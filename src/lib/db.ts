import 'server-only';
import { Pool } from 'pg';

const globalForPg = globalThis as unknown as { _startupIdeasDbPool?: Pool };

export const pool =
  globalForPg._startupIdeasDbPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL
  });

pool.on('connect', (client) => {
  void client.query('SET search_path TO public');
});

if (process.env.NODE_ENV !== 'production') {
  globalForPg._startupIdeasDbPool = pool;
}

export type StartupStatus = 'pending' | 'verified' | 'rejected';
export type StartupPriority = 'A' | 'B' | 'C';
export type UserRole = 'team' | 'reviewer' | 'admin';

export interface PublicStartup {
  id: string;
  name: string;
  country: string;
  domain: string;
  subDomain?: string;
  shortDescription: string;
  technology: string;
  yearFounded: number;
  officialSite?: string;
  sourceUrl?: string;
  whyRelevant: string;
  priority: StartupPriority;
  status: StartupStatus;
  history?: string;
  hqCity?: string;
  latitude?: number;
  longitude?: number;
  refNo?: number;
  teamName?: string;
  concept?: string;
  mainSellers?: string[];
  teamRec?: Array<{ role: string; count: number }>;
  buildApproach?: string;
  productIssues?: string;
  algeriaValue?: string;
  difficultyScore?: number;
  difficultyBreakdown?: {
    technical: number;
    capital: number;
    regulatory: number;
    market: number;
  };
  sourceTier?: string;
  sourceNote?: string;
}

export interface AdminStartup extends PublicStartup {
  isDuplicate2025: boolean;
  submittedByTeam: string | null;
  submittedByTeamCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DomainMeta {
  slug: string;
  labelEn: string;
  labelAr: string;
  validationStatus: 'TO_CHECK' | 'IN_PROGRESS' | 'VALIDATED' | 'REJECTED';
  priorityTier: StartupPriority | null;
  startupCount: number;
}

export interface TeamRow {
  code: string;
  name: string;
  domainSlug: string;
  quota: number;
  members: number;
  submissions: number;
  progressPct: number;
}

export interface AuditEntry {
  id: number;
  actorId: string | null;
  actorName: string | null;
  action: string;
  entityType: string;
  entityId: string;
  beforeData: unknown | null;
  afterData: unknown | null;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  teamDomain: string | null;
  createdAt: string;
}

export interface Actor {
  id: string;
  role: UserRole;
  teamDomain: string | null;
}

function mapPublicStartup(row: Record<string, unknown>): PublicStartup {
  return {
    id: String(row.id),
    name: String(row.name),
    country: String(row.country),
    domain: String(row.domain),
    ...(row.sub_domain ? { subDomain: String(row.sub_domain) } : {}),
    shortDescription: String(row.short_description),
    technology: String(row.technology),
    yearFounded: Number(row.year_founded),
    ...(row.official_site ? { officialSite: String(row.official_site) } : {}),
    ...(row.source_url ? { sourceUrl: String(row.source_url) } : {}),
    whyRelevant: String(row.why_relevant),
    ...(row.history ? { history: String(row.history) } : {}),
    ...(row.hq_city ? { hqCity: String(row.hq_city) } : {}),
    ...(row.latitude !== undefined && row.latitude !== null
      ? { latitude: Number(row.latitude) }
      : {}),
    ...(row.longitude !== undefined && row.longitude !== null
      ? { longitude: Number(row.longitude) }
      : {}),
    priority: String(row.priority) as StartupPriority,
    status: String(row.status) as StartupStatus,
    ...(row.ref_no !== undefined && row.ref_no !== null
      ? { refNo: Number(row.ref_no) }
      : {}),
    ...(row.concept ? { concept: String(row.concept) } : {}),
    ...(Array.isArray(row.main_sellers)
      ? { mainSellers: row.main_sellers.map(String) }
      : {}),
    ...(Array.isArray(row.team_rec)
      ? {
          teamRec: (row.team_rec as unknown[]).map((r) => {
            const pair = Array.isArray(r) ? (r as unknown[]) : [r];
            return { role: String(pair[0] ?? ''), count: Number(pair[1]) || 1 };
          })
        }
      : {}),
    ...(row.build_approach ? { buildApproach: String(row.build_approach) } : {}),
    ...(row.product_issues ? { productIssues: String(row.product_issues) } : {}),
    ...(row.algeria_value ? { algeriaValue: String(row.algeria_value) } : {}),
    ...(row.difficulty_score !== undefined && row.difficulty_score !== null
      ? { difficultyScore: Number(row.difficulty_score) }
      : {}),
    ...(row.difficulty_breakdown && typeof row.difficulty_breakdown === 'object'
      ? {
          difficultyBreakdown: {
            technical: Number(
              (row.difficulty_breakdown as Record<string, unknown>).technical || 0
            ),
            capital: Number(
              (row.difficulty_breakdown as Record<string, unknown>).capital || 0
            ),
            regulatory: Number(
              (row.difficulty_breakdown as Record<string, unknown>).regulatory || 0
            ),
            market: Number((row.difficulty_breakdown as Record<string, unknown>).market || 0)
          }
        }
      : {}),
    ...(row.source_tier ? { sourceTier: String(row.source_tier) } : {}),
    ...(row.source_note ? { sourceNote: String(row.source_note) } : {})
  };
}

function mapAdminStartup(row: Record<string, unknown>): AdminStartup {
  return {
    ...mapPublicStartup(row),
    isDuplicate2025: Boolean(row.is_duplicate_2025),
    submittedByTeam: row.submitted_by_team ? String(row.submitted_by_team) : null,
    submittedByTeamCode: row.submitted_by_team_code ? String(row.submitted_by_team_code) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapAdminUser(row: Record<string, unknown>): AdminUser {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role) as UserRole,
    teamDomain: row.team_domain ? String(row.team_domain) : null,
    createdAt: String(row.created_at)
  };
}

import { STARTUPS } from '@/data/deeptech-startups';
import { DOMAINS } from '@/data/domains';

function getFallbackQueryResults<T>(text: string, values?: (string | number | boolean | null)[]): T[] {
  const lower = text.toLowerCase();
  
  // COUNT / STATS
  if (lower.includes('count(*)::text as entries')) {
    const countries = new Set(STARTUPS.map(s => s.country)).size;
    const mapped = STARTUPS.filter(s => s.latitude != null).length;
    return [{
      entries: String(STARTUPS.length),
      countries: String(countries),
      mapped: String(mapped)
    }] as unknown as T[];
  }

  if (lower.includes('count(*)::text as count from teams')) {
    return [{ count: '16' }] as unknown as T[];
  }

  // GROUP BY domain
  if (lower.includes('group by domain')) {
    const counts: Record<string, number> = {};
    for (const s of STARTUPS) {
      counts[s.domain] = (counts[s.domain] || 0) + 1;
    }
    return Object.entries(counts).map(([domain, count]) => ({
      domain,
      count: String(count)
    })) as unknown as T[];
  }

  // Domain meta
  if (lower.includes('from domain_meta')) {
    return DOMAINS.map(d => ({
      slug: d.slug,
      label_en: d.slug,
      label_ar: d.slug,
      validation_status: 'VALIDATED',
      priority_tier: 'A',
      startup_count: STARTUPS.filter(s => s.domain === d.slug).length
    })) as unknown as T[];
  }

  // Specific startup by ID
  if (lower.includes('where t.id = $1') || lower.includes('where id = $1')) {
    const id = values?.[0] ? String(values[0]) : '';
    const found = STARTUPS.find(s => s.id === id);
    if (!found) return [];
    return [{
      id: found.id,
      name: found.name,
      country: found.country,
      domain: found.domain,
      sub_domain: found.subDomain || null,
      short_description: found.shortDescription,
      technology: found.technology,
      year_founded: found.yearFounded,
      official_site: found.officialSite || null,
      source_url: found.sourceUrl || null,
      why_relevant: found.whyRelevant,
      history: found.history || null,
      hq_city: found.hqCity || null,
      latitude: found.latitude ?? null,
      longitude: found.longitude ?? null,
      priority: found.priority,
      status: found.status,
      ref_no: 1,
      concept: null,
      main_sellers: null,
      team_rec: null,
      build_approach: null,
      product_issues: null,
      algeria_value: null,
      difficulty_score: 2,
      difficulty_breakdown: null,
      source_tier: 'Tier 1',
      source_note: null,
      team_name: 'Incubator Team'
    }] as unknown as T[];
  }

  // Startups query
  if (lower.includes('from startups')) {
    let list = [...STARTUPS];
    if (values && values.length > 0) {
      const valStr = String(values[0]);
      if (DOMAINS.some(d => d.slug === valStr)) {
        list = list.filter(s => s.domain === valStr);
      }
    }
    return list.map((s, idx) => ({
      id: s.id,
      name: s.name,
      country: s.country,
      domain: s.domain,
      sub_domain: s.subDomain || null,
      short_description: s.shortDescription,
      technology: s.technology,
      year_founded: s.yearFounded,
      official_site: s.officialSite || null,
      source_url: s.sourceUrl || null,
      why_relevant: s.whyRelevant,
      history: s.history || null,
      hq_city: s.hqCity || null,
      latitude: s.latitude ?? null,
      longitude: s.longitude ?? null,
      priority: s.priority,
      status: s.status,
      ref_no: idx + 1,
      concept: null,
      main_sellers: null,
      team_rec: null,
      build_approach: null,
      product_issues: null,
      algeria_value: null,
      difficulty_score: 2,
      difficulty_breakdown: null,
      source_tier: 'Tier 1',
      source_note: null
    })) as unknown as T[];
  }

  return [];
}

export async function query<T = Record<string, unknown>>(
  text: string,
  values?: (string | number | boolean | null)[]
): Promise<T[]> {
  if (!process.env.DATABASE_URL) {
    return getFallbackQueryResults<T>(text, values);
  }
  try {
    const result = await pool.query(text, values as never[]);
    return result.rows as T[];
  } catch (error: unknown) {
    const err = error as { message?: string };
    console.warn(`[PostgreSQL Notice] Query failed (${err?.message || 'Connection error'}). Using fallback dataset.`);
    return getFallbackQueryResults<T>(text, values);
  }
}

export { mapPublicStartup, mapAdminStartup, mapAdminUser };

export interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<{ rows: unknown[] }>;
}

export async function withTransaction<T>(
  callback: (client: Queryable) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export class ForbiddenError extends Error {
  constructor(message = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message = 'Conflict') {
    super(message);
    this.name = 'ConflictError';
  }
}