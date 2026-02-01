-- Row Level Security Policies for Matches Table
-- Run this in Supabase SQL Editor if you get 403 Forbidden errors

-- Allow authenticated users to view all matches
create policy "Anyone can view matches"
  on public.matches for select
  using (true);

-- Allow authenticated users to create matches
create policy "Authenticated users can create matches"
  on public.matches for insert
  with check (auth.uid() = created_by);

-- Allow users to update their own matches
create policy "Users can update own matches"
  on public.matches for update
  using (auth.uid() = created_by);

-- Allow users to delete their own matches
create policy "Users can delete own matches"
  on public.matches for delete
  using (auth.uid() = created_by);

-- Don't forget to enable RLS on the table
alter table public.matches enable row level security;
