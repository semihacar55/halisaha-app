-- 1. Update the handle_new_user function to extract new metadata
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (
    id, 
    email, 
    full_name, 
    avatar_url,
    age,
    position,
    city,
    district
  )
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url',
    (new.raw_user_meta_data->>'age')::int,
    new.raw_user_meta_data->>'position',
    new.raw_user_meta_data->>'city',
    new.raw_user_meta_data->>'district'
  );
  return new;
end;
$$ language plpgsql security definer;

-- 2. Make sure the trigger exists (it should, but just in case)
/*
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
*/
