-- 1. ENABLE EXTENSIONS (Needed for UUIDs)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CREATE PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users NOT NULL PRIMARY KEY,
  email text,
  full_name text,
  position text DEFAULT 'Belirtilmedi',
  bio text,
  avatar_url text,
  stats jsonb DEFAULT '{"rating": 0, "matches": 0, "goals": 0, "assists": 0}'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. CREATE TEAMS AND MEMBERS
CREATE TABLE IF NOT EXISTS public.teams (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  name text NOT NULL,
  captain_id uuid REFERENCES public.profiles(id),
  wins int DEFAULT 0,
  losses int DEFAULT 0,
  draws int DEFAULT 0,
  established_year int DEFAULT 2024,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  team_id uuid REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text DEFAULT 'member',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. CREATE MATCHES TABLE AND ENSURE COLUMNS
CREATE TABLE IF NOT EXISTS public.matches (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  title text NOT NULL,
  city text NOT NULL,
  district text NOT NULL,
  location text NOT NULL,
  date text NOT NULL,
  time text NOT NULL,
  max_players int DEFAULT 14,
  current_players int DEFAULT 0, -- Ensure it exists
  created_by uuid REFERENCES public.profiles(id),
  status text DEFAULT 'open',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Extra check for older tables
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS current_players int DEFAULT 0;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS max_players int DEFAULT 14;

-- 5. CREATE PARTICIPANTS AND MESSAGES
CREATE TABLE IF NOT EXISTS public.match_participants (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  match_id uuid REFERENCES public.matches(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'joined',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  match_id uuid REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES public.profiles(id),
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. ENABLE ROW LEVEL SECURITY ON ALL TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- 7. CLEAR AND RECREATE RLS POLICIES
DO $$ 
BEGIN
    -- DROP EXISTING POLICIES TO AVOID CONFLICTS
    DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
    DROP POLICY IF EXISTS "Users can update own profiles" ON public.profiles;
    DROP POLICY IF EXISTS "Anyone can view matches" ON public.matches;
    DROP POLICY IF EXISTS "Authenticated users can create matches" ON public.matches;
    DROP POLICY IF EXISTS "Users can update own matches" ON public.matches;
    DROP POLICY IF EXISTS "Participants are viewable by everyone" ON public.match_participants;
    DROP POLICY IF EXISTS "Authenticated users can join matches" ON public.match_participants;
END $$;

-- 8. DEFINE POLICIES
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profiles" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Anyone can view matches" ON public.matches FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create matches" ON public.matches FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own matches" ON public.matches FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Participants are viewable by everyone" ON public.match_participants FOR SELECT USING (true);
CREATE POLICY "Authenticated users can join matches" ON public.match_participants FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Messages are viewable by everyone" ON public.messages FOR SELECT USING (true);
CREATE POLICY "Anyone can send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- 9. AUTH TRIGGER (Auto-create profile)
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
