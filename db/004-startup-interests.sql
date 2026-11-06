-- Startup interest board used by the startup-ideas and digest features.
CREATE TABLE IF NOT EXISTS public.startup_interests (
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  startup_id text NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (member_id, startup_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS startup_interests_startup_member_idx
  ON public.startup_interests (startup_id, member_id);

CREATE INDEX IF NOT EXISTS startup_interests_member_idx
  ON public.startup_interests (member_id);
