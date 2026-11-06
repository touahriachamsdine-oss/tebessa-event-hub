CREATE TABLE IF NOT EXISTS public.app_users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'pending_approval', 'disabled')),
  profile jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS app_users_status_idx
  ON public.app_users (status);

CREATE TABLE IF NOT EXISTS public.app_documents (
  collection text NOT NULL,
  id text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection, id),
  CHECK (collection IN (
    'attendances',
    'chat',
    'contracts',
    'events',
    'invitations',
    'inventory',
    'offers',
    'registrations',
    'startups'
  ))
);

CREATE INDEX IF NOT EXISTS app_documents_collection_idx
  ON public.app_documents (collection);

CREATE INDEX IF NOT EXISTS app_documents_data_gin_idx
  ON public.app_documents USING gin (data);

CREATE UNIQUE INDEX IF NOT EXISTS app_documents_registration_user_event_idx
  ON public.app_documents ((data ->> 'userId'), (data ->> 'eventId'))
  WHERE collection = 'registrations';
