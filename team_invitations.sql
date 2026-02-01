-- 0. PROFIL TABLOSUNA EKSİK KOLONLARI EKLE (Filtreleme için)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS district text;

-- 1. TAKIM DAVETLERİ TABLOSUNU OLUŞTUR
CREATE TABLE IF NOT EXISTS public.team_invitations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    receiver_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    status text DEFAULT 'pending', -- 'pending', 'accepted', 'rejected'
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(sender_id, receiver_id)
);

-- 2. RLS GÜVENLİK POLİTİKALARI
ALTER TABLE public.team_invitations ENABLE ROW LEVEL SECURITY;

-- Herkes gönderdiği veya aldığı davetleri görebilir
DROP POLICY IF EXISTS "Users can view their sent or received invitations" ON public.team_invitations;
CREATE POLICY "Users can view their sent or received invitations" 
ON public.team_invitations FOR SELECT 
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Sadece gerçek kullanıcılar davet gönderebilir
DROP POLICY IF EXISTS "Users can send invitations" ON public.team_invitations;
CREATE POLICY "Users can send invitations" 
ON public.team_invitations FOR INSERT 
WITH CHECK (auth.uid() = sender_id);

-- Alıcılar durumu güncelleyebilir (kabul/ret)
DROP POLICY IF EXISTS "Receivers can update invitation status" ON public.team_invitations;
CREATE POLICY "Receivers can update invitation status" 
ON public.team_invitations FOR UPDATE 
USING (auth.uid() = receiver_id);
