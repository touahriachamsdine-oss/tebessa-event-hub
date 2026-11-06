# Neon PostgreSQL setup

Set `DATABASE_URL` to the Neon connection string in `.env.local` for development
and in the deployment platform's secret settings for production. Do not commit the
connection string. Use the pooled connection endpoint for the app.

Apply [`db/003-neon-app-data.sql`](../db/003-neon-app-data.sql) to create the
application user and document tables. This migration is intentionally separate
from the existing startup schema and does not import any Firebase data.

The app's authentication now uses NextAuth credentials backed by `app_users`.
New accounts are stored as `pending_approval` and must be activated by an
administrator before they can sign in. Elevated roles must be assigned by an
administrator. Firestore collections are represented as JSONB documents in
`app_documents`; all database access goes through server-side route handlers.
