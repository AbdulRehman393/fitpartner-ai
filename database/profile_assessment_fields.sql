ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS assessment_data jsonb NOT NULL DEFAULT '{}'::jsonb;
