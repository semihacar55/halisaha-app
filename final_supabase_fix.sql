-- 1. FIX MATCHES TABLE SCHEMA
-- Ensure current_players and max_players exist
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS current_players int DEFAULT 0;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS max_players int DEFAULT 14;

-- 2. ENABLE RLS
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- 3. RLS POLICIES FOR MATCHES
DROP POLICY IF EXISTS "Anyone can view matches" ON public.matches;
CREATE POLICY "Anyone can view matches" ON public.matches FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create matches" ON public.matches;
CREATE POLICY "Authenticated users can create matches" ON public.matches FOR INSERT WITH CHECK (auth.uid() = created_by);

DROP POLICY IF EXISTS "Users can update own matches" ON public.matches;
CREATE POLICY "Users can update own matches" ON public.matches FOR UPDATE USING (auth.uid() = created_by);

-- 4. RLS POLICIES FOR PROFILES
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profiles" ON public.profiles;
CREATE POLICY "Users can update own profiles" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 5. RLS POLICIES FOR PARTICIPANTS
DROP POLICY IF EXISTS "Participants are viewable by everyone" ON public.match_participants;
CREATE POLICY "Participants are viewable by everyone" ON public.match_participants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can join matches" ON public.match_participants;
CREATE POLICY "Authenticated users can join matches" ON public.match_participants FOR INSERT WITH CHECK (auth.uid() = user_id);
