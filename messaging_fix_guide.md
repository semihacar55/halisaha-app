# Mesajlaşma Sorunu - Kesin Çözüm Rehberi

## Adım 1: SQL Düzeltmesini Uygula

Aşağıdaki kodu **Supabase Dashboard > SQL Editor**'da çalıştır:

```sql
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

-- 2. Schema update
alter table public.conversations add column if not exists created_by uuid references public.profiles(id);

-- 3. Clean up ALL old policies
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

-- 4. NEW Robust Policies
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
```

## Adım 2: Konsol Hatalarını Kontrol Et

1. Tarayıcıda **F12** tuşuna bas
2. **Console** sekmesine gel
3. **Şahan Güven**'e tekrar tıkla
4. Konsoldaki **kırmızı hata mesajlarını** bana gönder

## Muhtemel Hatalar ve Çözümleri

### Hata 1: "new row violates row-level security policy"
**Çözüm**: Yukarıdaki SQL'i çalıştırmadın. Adım 1'e dön.

### Hata 2: "column 'created_by' does not exist"
**Çözüm**: SQL'i çalıştırmadın. Adım 1'e dön.

### Hata 3: "infinite recursion detected in policy"
**Çözüm**: Eski policy'ler hala duruyor. SQL'i tekrar çalıştır.

### Hata 4: RPC hatası
**Çözüm**: `get_direct_conversation` fonksiyonu eksik. `setup_messaging.sql` dosyasını Supabase'de çalıştır.

## Doğrulama

SQL çalıştıktan sonra:
1. Sayfayı yenile (F5)
2. Mesajlar'a git
3. Yeşil "+" butonuna tıkla
4. "şahan" diye ara
5. Şahan Güven'e tıkla
6. Sohbet sayfası açılmalı ✅
