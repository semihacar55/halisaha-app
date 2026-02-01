-- RUN THIS IN SUPABASE SQL EDITOR

-- 1. Helper function (Security Definer) to break recursion
create or replace function public.is_conv_member(c_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.conversation_members
    where conversation_id = c_id and user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- 2. CRITICAL: Helper RPC for finding direct conversations between two users
create or replace function public.get_direct_conversation(user_a uuid, user_b uuid)
returns table (conversation_id uuid) as $$
begin
  return query
  select cm1.conversation_id
  from public.conversation_members cm1
  join public.conversation_members cm2 on cm1.conversation_id = cm2.conversation_id
  join public.conversations c on c.id = cm1.conversation_id
  where c.type = 'direct'
  and cm1.user_id = user_a
  and cm2.user_id = user_b;
end;
$$ language plpgsql security definer;

-- 3. Schema update
alter table public.conversations add column if not exists created_by uuid references public.profiles(id);

-- 4. Clean up ALL old policies
drop policy if exists "Conversations are viewable by members" on public.conversations;
drop policy if exists "Members can view their conversation memberships" on public.conversation_members;
drop policy if exists "Conversations viewable by members" on public.conversations;
drop policy if exists "Members see teammates" on public.conversation_members;
drop policy if exists "Conversations viewable by members or creator" on public.conversations;
drop policy if exists "Messages viewable by members" on public.messages;
drop policy if exists "Users can send messages" on public.messages;
drop policy if exists "Authenticated users can create conversations" on public.conversations;
drop policy if exists "Messages are viewable by conversation members" on public.messages;
drop policy if exists "Users can send messages to their conversations" on public.messages;
drop policy if exists "Authenticated users can join conversations" on public.conversation_members;
drop policy if exists "select_conv" on public.conversations;
drop policy if exists "insert_conv" on public.conversations;
drop policy if exists "select_members" on public.conversation_members;
drop policy if exists "insert_members" on public.conversation_members;
drop policy if exists "select_messages" on public.messages;
drop policy if exists "insert_messages" on public.messages;

-- 5. NEW Robust Policies
-- Conversations
create policy "select_conv" on public.conversations for select 
  using (public.is_conv_member(id) or created_by = auth.uid());
create policy "insert_conv" on public.conversations for insert 
  with check (auth.role() = 'authenticated');

-- Members
create policy "select_members" on public.conversation_members for select 
  using (public.is_conv_member(conversation_id));
create policy "insert_members" on public.conversation_members for insert 
  with check (auth.role() = 'authenticated');

-- Messages
create policy "select_messages" on public.messages for select 
  using (public.is_conv_member(conversation_id));
create policy "insert_messages" on public.messages for insert 
  with check (sender_id = auth.uid() and public.is_conv_member(conversation_id));

-- 6. Enable Realtime (CRITICAL for instant updates)
do $$
begin
  -- 1. Ensure publication exists
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;

  -- 2. Add tables to publication (ignore errors if already added)
  begin
    alter publication supabase_realtime add table public.messages;
  exception when others then
    raise notice 'Table messages already in publication or error occurred';
  end;

  begin
    alter publication supabase_realtime add table public.conversations;
  exception when others then
    raise notice 'Table conversations already in publication or error occurred';
  end;
end $$;
