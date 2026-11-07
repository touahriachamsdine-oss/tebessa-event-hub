# Neon PostgreSQL setup

Set `DATABASE_URL` to the Neon connection string in `.env.local` for development
and in the deployment platform's secret settings for production. Do not commit the
connection string. Use the pooled connection endpoint for the app.

Apply [`db/003-neon-app-data.sql`](../db/003-neon-app-data.sql) to create the
application user and document tables, then
[`db/004-startup-interests.sql`](../db/004-startup-interests.sql) to create the
startup interest board. These migrations are intentionally separate from the
existing startup schema and do not import any Firebase data.

The app's authentication now uses NextAuth credentials backed by `app_users`.
New accounts are stored as `pending_approval` and must be activated by an
administrator before they can sign in. Elevated roles must be assigned by an
administrator. Firestore collections are represented as JSONB documents in
`app_documents`; all database access goes through server-side route handlers.

## Import startup project translations

The AI Startup Ideas DZ project data and Arabic/French translations are sourced
from the separate `startup-ideas-dz` project. Apply
[`db/002-startup-enrichment.sql`](../db/002-startup-enrichment.sql) to the
existing startup database first so all translated fields are available.

With `DATABASE_URL` set in the shell, import from the source project directory:

```powershell
npm run db:import-startup-translations -- --source-dir "C:\Users\anouar\Desktop\last gift\startup-ideas-dz" --dry-run
npm run db:import-startup-translations -- --source-dir "C:\Users\anouar\Desktop\last gift\startup-ideas-dz"
```

The dry run validates and counts the source rows without connecting to Neon.
The import matches projects by existing ID first and then by a unique slug from
the English name. Ambiguous or unknown projects are skipped and counted. It
imports Arabic and French display fields, with the source's curated translations
taking precedence over generated translations, and does not change startup
records, catalogue status, or English content. Existing translation fields are
preserved when the source has no value for them.
