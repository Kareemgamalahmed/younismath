CREATE TABLE public.fractions_progress (
 device_key_hash text PRIMARY KEY,
 progress jsonb NOT NULL DEFAULT '{}'::jsonb,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.fractions_progress TO service_role;
REVOKE ALL ON public.fractions_progress FROM anon, authenticated;
ALTER TABLE public.fractions_progress ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.fractions_progress IS 'Private fractions checkpoints accessed only by the server using a verified device capability cookie.';