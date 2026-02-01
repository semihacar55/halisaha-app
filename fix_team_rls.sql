-- Enable RLS
alter table public.teams enable row level security;
alter table public.team_members enable row level security;

-- TEAMS POLICIES
drop policy if exists "Teams are viewable by everyone" on public.teams;
create policy "Teams are viewable by everyone" on public.teams
  for select using (true);

drop policy if exists "Authenticated users can create teams" on public.teams;
create policy "Authenticated users can create teams" on public.teams
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "Captains can update their teams" on public.teams;
create policy "Captains can update their teams" on public.teams
  for update using (auth.uid() = captain_id);

drop policy if exists "Captains can delete their teams" on public.teams;
create policy "Captains can delete their teams" on public.teams
  for delete using (auth.uid() = captain_id);

-- TEAM MEMBERS POLICIES
drop policy if exists "Team members are viewable by everyone" on public.team_members;
create policy "Team members are viewable by everyone" on public.team_members
  for select using (true);

drop policy if exists "Authenticated users can join teams" on public.team_members;
create policy "Authenticated users can join teams" on public.team_members
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "Members can leave teams" on public.team_members;
create policy "Members can leave teams" on public.team_members
  for delete using (auth.uid() = user_id);
