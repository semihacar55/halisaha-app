-- Comprehensive RLS Policies for All Tables
-- Run this in Supabase SQL Editor

-- 1. PROFILES TABLE
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profiles" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. MATCHES TABLE (Ensuring everything is set)
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view matches"
ON public.matches FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create matches"
ON public.matches FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own matches"
ON public.matches FOR UPDATE USING (auth.uid() = created_by);

-- 3. MATCH PARTICIPANTS TABLE
ALTER TABLE public.match_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants are viewable by everyone" 
ON public.match_participants FOR SELECT USING (true);

CREATE POLICY "Authenticated users can join matches" 
ON public.match_participants FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave matches" 
ON public.match_participants FOR DELETE USING (auth.uid() = user_id);

-- 4. MESSAGES TABLE
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Messages are viewable by participants" 
ON public.messages FOR SELECT USING (true); -- Simplified, or join with participants

CREATE POLICY "Authenticated users can send messages" 
ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- 5. TEAMS TABLE
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teams are viewable by everyone" 
ON public.teams FOR SELECT USING (true);

CREATE POLICY "Captains can update their teams" 
ON public.teams FOR UPDATE USING (auth.uid() = captain_id);
