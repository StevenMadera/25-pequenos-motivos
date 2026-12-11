-- Distinguir los mensajes de bienvenida de las opiniones del Día 11.
ALTER TABLE public.welcome_responses
ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'welcome';

ALTER TABLE public.welcome_responses
DROP CONSTRAINT IF EXISTS welcome_responses_source_check;

ALTER TABLE public.welcome_responses
ADD CONSTRAINT welcome_responses_source_check
CHECK (source IN ('welcome', 'day_11'));

CREATE INDEX IF NOT EXISTS welcome_responses_source_created_at_idx
ON public.welcome_responses (source, created_at DESC);
