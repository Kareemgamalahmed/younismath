DROP POLICY "Anyone can read scores" ON public.scores;

CREATE POLICY "Read own device scores"
ON public.scores
FOR SELECT
TO public
USING (
  session_id = COALESCE(
    NULLIF(current_setting('request.headers', true)::jsonb ->> 'x-kid-session-id', ''),
    ''
  )
);