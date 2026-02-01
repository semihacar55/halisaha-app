-- Enable Row Level Security
alter table auth.users enable row level security;

-- PROFILES TABLE
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  position text default 'Belirtilmedi',
  bio text,
  avatar_url text,
  stats jsonb default '{"rating": 0, "matches": 0, "goals": 0, "assists": 0}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Profiles
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone." on public.profiles for select using (true);
create policy "Users can insert their own profile." on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on public.profiles for update using (auth.uid() = id);

-- TEAMS TABLE
create table public.teams (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  captain_id uuid references public.profiles(id),
  wins int default 0,
  losses int default 0,
  draws int default 0,
  established_year int default 2024,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TEAM MEMBERS
create table public.team_members (
  id uuid default uuid_generate_v4() primary key,
  team_id uuid references public.teams(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text default 'member', -- 'captain', 'member'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- MATCHES TABLE
create table public.matches (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  city text not null,
  district text not null,
  location text not null,
  date text not null, -- Store as string for flexibility or date type
  time text not null,
  max_players int default 14,
  created_by uuid references public.profiles(id),
  status text default 'open', -- 'open', 'full', 'finished'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- MATCH PARTICIPANTS
create table public.match_participants (
  id uuid default uuid_generate_v4() primary key,
  match_id uuid references public.matches(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  status text default 'joined',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- MESSAGES TABLE
create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  match_id uuid references public.matches(id) on delete cascade,
  sender_id uuid references public.profiles(id),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TRIGGER FOR NEW USER CREATION (Auto-Profile)
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
