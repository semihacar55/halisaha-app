-- 1. BACKFILL MISSING PROFILES
-- This ensures anyone registered in auth.users also has a profile
INSERT INTO public.profiles (id, email, full_name, avatar_url)
SELECT 
    id, 
    email, 
    raw_user_meta_data->>'full_name', 
    raw_user_meta_data->>'avatar_url'
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO NOTHING;

-- 2. VERIFY MATCHES TABLE CONSTRAINTS
-- If the foreign key to profiles is causing too many issues, make it optional 
-- or ensure it's robust. (Keeping it as is for now as backfill should fix it).

-- 3. ENSURE RLS FOR SELECT IS TRULY PUBLIC
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view matches" ON public.matches;
CREATE POLICY "Anyone can view matches" ON public.matches FOR SELECT USING (true);
