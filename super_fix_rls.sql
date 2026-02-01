-- 1. FIX PROFILES RLS (MISSING INSERT POLICY WAS THE CULPRIT)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Clear old policies to be safe
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Create robust policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);


-- 2. FIX MATCHES RLS
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view matches" ON public.matches;
DROP POLICY IF EXISTS "Authenticated users can create matches" ON public.matches;
DROP POLICY IF EXISTS "Users can update own matches" ON public.matches;

CREATE POLICY "Anyone can view matches" ON public.matches FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create matches" ON public.matches FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own matches" ON public.matches FOR UPDATE USING (auth.uid() = created_by);


-- 3. FIX PARTICIPANTS RLS
ALTER TABLE public.match_participants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Participants are viewable by everyone" ON public.match_participants;
DROP POLICY IF EXISTS "Authenticated users can join matches" ON public.match_participants;

CREATE POLICY "Participants are viewable by everyone" ON public.match_participants FOR SELECT USING (true);
CREATE POLICY "Authenticated users can join matches" ON public.match_participants FOR INSERT WITH CHECK (auth.uid() = user_id);


-- 4. MANUALLY ENSURE CURRENT USER PROFILE EXISTS
-- This fixes the "Foreign Key" error for existing users
INSERT INTO public.profiles (id, email, full_name)
SELECT id, email, raw_user_meta_data->>'full_name'
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO NOTHING;
