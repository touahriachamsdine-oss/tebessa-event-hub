-- Images uploaded from the admin UI (event covers, etc.).
-- The /api/images route also creates this table on first use, so applying
-- this file manually is optional.
CREATE TABLE IF NOT EXISTS public.app_images (
  id text PRIMARY KEY,
  content_type text NOT NULL,
  data bytea NOT NULL,
  size_bytes integer NOT NULL,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);
