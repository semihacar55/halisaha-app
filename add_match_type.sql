-- Add missing columns to matches table
alter table public.matches 
add column if not exists match_type text default 'player_search',
add column if not exists team_id uuid references public.teams(id);

-- Update existing records to have a default type
update public.matches set match_type = 'player_search' where match_type is null;

-- Enable RLS on matches if not already enabled
alter table public.matches enable row level security;

-- Policies for matches (ensure users can create matches)
drop policy if exists "Matches are viewable by everyone" on public.matches;
create policy "Matches are viewable by everyone" on public.matches 
  for select using (true);

drop policy if exists "Authenticated users can create matches" on public.matches;
create policy "Authenticated users can create matches" on public.matches 
  for insert with check (auth.role() = 'authenticated');
