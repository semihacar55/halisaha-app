-- MATCHES TABLE
-- Copy and paste this into Supabase SQL Editor

create table public.matches (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  city text not null,
  district text not null,
  location text not null,
  date text not null,
  time text not null,
  current_players int default 0,
  max_players int default 14,
  status text default 'open',
  created_by uuid references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.matches enable row level security;

-- RLS Policies
create policy "Anyone can view matches"
  on public.matches for select
  using (true);

create policy "Authenticated users can create matches"
  on public.matches for insert
  with check (auth.uid() = created_by);

create policy "Users can update own matches"
  on public.matches for update
  using (auth.uid() = created_by);

create policy "Users can delete own matches"
  on public.matches for delete
  using (auth.uid() = created_by);

-- Create index for faster queries
create index matches_created_by_idx on public.matches(created_by);
create index matches_status_idx on public.matches(status);
create index matches_city_idx on public.matches(city);
