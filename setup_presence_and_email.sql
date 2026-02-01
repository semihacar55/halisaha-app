-- Add last_seen column to profiles
alter table public.profiles 
add column if not exists last_seen timestamp with time zone default now();

-- Update the handle_new_user function to include last_seen if needed (optional as it defaults to now())
-- We don't need to change the function as the default handles it.

-- Enable pg_net for making HTTP requests (Email)
create extension if not exists pg_net with schema extensions;

-- Make sure we can use it
grant usage on schema extensions to postgres, anon, authenticated, service_role;
