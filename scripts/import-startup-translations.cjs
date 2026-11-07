const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

const LOCALES = ['ar', 'fr'];
const TEXT_FIELDS = [
  'name',
  'country',
  'sub_domain',
  'short_description',
  'technology',
  'why_relevant',
  'history',
  'hq_city',
  'concept',
  'build_approach',
  'product_issues',
  'algeria_value'
];
const JSON_FIELDS = ['main_sellers', 'team_rec', 'product_issues'];
const DB_FIELDS = [
  'startup_id',
  'locale',
  'name',
  'country',
  'sub_domain',
  'short_description',
  'technology',
  'why_relevant',
  'history',
  'hq_city',
  'concept',
  ...JSON_FIELDS,
  'build_approach',
  'algeria_value'
];
const BATCH_SIZE = 250;

function parseArgs(args) {
  const options = { sourceDir: '', dryRun: false };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--source-dir') {
      options.sourceDir = args[i + 1] || '';
      i += 1;
    } else if (args[i] === '--dry-run') {
      options.dryRun = true;
    } else if (args[i] === '--help') {
      options.help = true;
    } else {
      throw new Error(`Unknown argument: ${args[i]}`);
    }
  }
  return options;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'imported';
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function assignLocale(map, key, locale, values) {
  if (!values || typeof values !== 'object') return;
  const mapKey = `${key}|${locale}`;
  const row = map.get(mapKey) || { sourceKey: key, locale };
  for (const field of [...TEXT_FIELDS, ...JSON_FIELDS]) {
    const value = values[field];
    if (value !== undefined && value !== null && value !== '') {
      row[field] = value;
    }
  }
  map.set(mapKey, row);
}

function loadTranslations(sourceDir) {
  const globalDir = path.join(sourceDir, 'data', 'global');
  const v2Dir = path.join(globalDir, 'v2');
  const curatedDir = path.join(globalDir, 'translations');
  if (!fs.existsSync(v2Dir) || !fs.existsSync(curatedDir)) {
    throw new Error('Source must contain data/global/v2 and data/global/translations');
  }

  const translations = new Map();
  let projectFiles = 0;
  for (const file of fs.readdirSync(v2Dir).filter((name) => name.endsWith('.json'))) {
    const records = readJson(path.join(v2Dir, file));
    if (!Array.isArray(records)) continue;
    projectFiles += 1;
    for (const record of records) {
      if (!record.name) continue;
      const key = slugify(record.name);
      for (const locale of LOCALES) {
        assignLocale(translations, key, locale, {
          name: record.name,
          country: record.country,
          sub_domain: record.sub_domain,
          ...record.translations?.[locale]
        });
      }
    }
  }

  const seedPath = path.join(sourceDir, 'scripts', 'translations-seed-data.json');
  if (fs.existsSync(seedPath)) {
    for (const [key, locales] of Object.entries(readJson(seedPath))) {
      for (const locale of LOCALES) {
        assignLocale(translations, key, locale, locales[locale]);
      }
    }
  }

  for (const file of fs.readdirSync(curatedDir).filter((name) => name.endsWith('.json') && !name.startsWith('_'))) {
    const records = readJson(path.join(curatedDir, file));
    for (const [key, locales] of Object.entries(records)) {
      for (const locale of LOCALES) {
        assignLocale(translations, key, locale, locales[locale]);
      }
    }
  }

  const rows = [...translations.values()];
  const incomplete = rows.filter((row) =>
    ['name', 'short_description', 'technology', 'why_relevant'].some(
      (field) => typeof row[field] !== 'string' || row[field].trim() === ''
    )
  );
  if (incomplete.length) {
    throw new Error(`${incomplete.length} translation rows lack required display fields`);
  }

  return { rows, projectFiles };
}

function printCounts(rows, projectFiles, extra = {}) {
  const counts = Object.fromEntries(LOCALES.map((locale) => [
    locale,
    rows.filter((row) => row.locale === locale).length
  ]));
  console.log(`Read ${projectFiles} project-data files; prepared ${rows.length} locale rows.`);
  console.log(`Locale rows: Arabic ${counts.ar}, French ${counts.fr}.`);
  if (extra.matched !== undefined) {
    console.log(`Matched ${extra.matched} rows; skipped ${extra.unmatched} unmatched and ${extra.ambiguous} ambiguous rows.`);
  }
}

function buildInsert(rows) {
  const values = [];
  const tuples = rows.map((row) => {
    const first = values.length;
    for (const field of DB_FIELDS) {
      const value = row[field] ?? null;
      values.push(JSON_FIELDS.includes(field) && value !== null ? JSON.stringify(value) : value);
    }
    const params = DB_FIELDS.map((field, index) => {
      const parameter = `$${first + index + 1}`;
      return JSON_FIELDS.includes(field) ? `${parameter}::jsonb` : parameter;
    });
    return `(${params.join(', ')})`;
  });
  const updates = DB_FIELDS.slice(2).map(
    (field) => `${field} = COALESCE(EXCLUDED.${field}, startup_translations.${field})`
  );
  updates.push('updated_at = now()');
  return {
    text: `INSERT INTO startup_translations (${DB_FIELDS.join(', ')})
      VALUES ${tuples.join(', ')}
      ON CONFLICT (startup_id, locale) DO UPDATE SET ${updates.join(', ')}`,
    values
  };
}

async function importRows(rows, projectFiles) {
  if (!process.env.DATABASE_URL) {
    throw new Error('Set DATABASE_URL in the environment before importing.');
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const { rows: startups } = await pool.query('SELECT id, name FROM startups');
    const ids = new Set(startups.map((startup) => String(startup.id)));
    const idsBySlug = new Map();
    const ambiguousSlugs = new Set();
    for (const startup of startups) {
      const slug = slugify(startup.name);
      if (idsBySlug.has(slug) && idsBySlug.get(slug) !== String(startup.id)) {
        ambiguousSlugs.add(slug);
      } else {
        idsBySlug.set(slug, String(startup.id));
      }
    }

    const matched = [];
    let unmatched = 0;
    let ambiguous = 0;
    for (const row of rows) {
      let startupId;
      if (ids.has(row.sourceKey)) {
        startupId = row.sourceKey;
      } else if (ambiguousSlugs.has(row.sourceKey)) {
        ambiguous += 1;
        continue;
      } else {
        startupId = idsBySlug.get(row.sourceKey);
      }
      if (!startupId) {
        unmatched += 1;
        continue;
      }
      matched.push({ ...row, startup_id: startupId });
    }
    printCounts(rows, projectFiles, { matched: matched.length, unmatched, ambiguous });
    if (!matched.length) throw new Error('No source translations match a project in the target database.');

    await pool.query('BEGIN');
    try {
      for (let offset = 0; offset < matched.length; offset += BATCH_SIZE) {
        const batch = matched.slice(offset, offset + BATCH_SIZE);
        const insert = buildInsert(batch);
        await pool.query(insert.text, insert.values);
      }
      await pool.query('COMMIT');
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }

    console.log(`Imported ${matched.length} Arabic/French translation rows.`);
  } finally {
    await pool.end();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log('Usage: node scripts/import-startup-translations.cjs --source-dir <startup-ideas-dz> [--dry-run]');
    return;
  }
  if (!options.sourceDir) {
    throw new Error('Pass --source-dir with the startup-ideas-dz project directory.');
  }

  const sourceDir = path.resolve(options.sourceDir);
  const { rows, projectFiles } = loadTranslations(sourceDir);
  if (options.dryRun) {
    printCounts(rows, projectFiles);
    console.log('Dry run only; no database connection was opened.');
    return;
  }
  await importRows(rows, projectFiles);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
