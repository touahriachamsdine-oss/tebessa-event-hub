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
