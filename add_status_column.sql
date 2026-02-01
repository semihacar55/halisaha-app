-- EXPLICITLY ADD MISSING COLUMNS (In case CREATE TABLE IF NOT EXISTS skipped them)
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS status text DEFAULT 'open';
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS current_players int DEFAULT 0;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS max_players int DEFAULT 14;

-- Refresh schema cache workaround: 
-- Sometimes Supabase needs a "nudge" to see new columns. 
-- Running a dummy comment or changing a description can help.
COMMENT ON TABLE public.matches IS 'Table for storing football match advertisements';
