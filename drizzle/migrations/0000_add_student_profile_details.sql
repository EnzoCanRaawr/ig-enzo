ALTER TABLE public.about_content
  ADD COLUMN IF NOT EXISTS birth_date date,
  ADD COLUMN IF NOT EXISTS school_name text,
  ADD COLUMN IF NOT EXISTS school_level text,
  ADD COLUMN IF NOT EXISTS school_program text,
  ADD COLUMN IF NOT EXISTS graduation_year text;

UPDATE public.about_content
SET birth_date = DATE '2009-09-29'
WHERE birth_date IS NULL;