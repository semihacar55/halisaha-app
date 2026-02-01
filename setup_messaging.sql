-- SUPPORT FOR REAL MESSAGING (Conversations & Direct Messages)

-- 1. Create Conversations Table
create table if not exists public.conversations (
  id uuid default uuid_generate_v4() primary key,
  type text not null default 'direct', -- 'direct' or 'match'
  match_id uuid references public.matches(id) on delete cascade,
  last_message_at timestamp with time zone default now(),
  created_at timestamp with time zone default now()
);

-- 2. Create Conversation Members Table
create table if not exists public.conversation_members (
  id uuid default uuid_generate_v4() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique(conversation_id, user_id)
);

-- 3. Update Messages Table to support Conversations
-- We add conversation_id. We keep match_id for legacy but it will be redundant if we use conversations.
alter table public.messages add column if not exists conversation_id uuid references public.conversations(id) on delete cascade;

-- 4. RLS Policies
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;

-- Conversations are viewable by their members
create policy "Conversations viewable by members" on public.conversations
  for select using (
    id in (
      select conversation_id from public.conversation_members 
      where user_id = auth.uid()
    )
  );

-- Conversation members are viewable by other members of the same conversation
create policy "Members see teammates" on public.conversation_members
  for select using (
    conversation_id in (
      select cm.conversation_id from public.conversation_members cm 
      where cm.user_id = auth.uid()
    )
  );

-- Authenticated users can create conversation members (needed when starting a chat)
create policy "Authenticated users can join conversations" on public.conversation_members
  for insert with check (auth.role() = 'authenticated');

-- Authenticated users can create conversations
create policy "Authenticated users can create conversations" on public.conversations
  for insert with check (auth.role() = 'authenticated');

-- Update Messages RLS
alter table public.messages enable row level security;

create policy "Messages are viewable by conversation members" on public.messages
  for select using (
    exists (
      select 1 from public.conversation_members 
      where conversation_id = messages.conversation_id 
      and user_id = auth.uid()
    )
  );

create policy "Users can send messages to their conversations" on public.messages
  for insert with check (
    sender_id = auth.uid() and 
    exists (
      select 1 from public.conversation_members 
      where conversation_id = messages.conversation_id 
      and user_id = auth.uid()
    )
  );

-- 5. Helper RPC for finding direct conversations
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
