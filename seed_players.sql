-- RASTGELE OYUNCULAR EKLE (Transfer Pazarı için)
-- Not: Bu ID'ler gerçek auth.users ile eşleşmeyebilir ancak RLS SELECT politikası true olduğu için görüntülenebilir.
-- 'gen_random_uuid()' fonksiyonu Supabase'de varsayılan olarak mevcuttur.

INSERT INTO public.profiles (id, full_name, position, bio, avatar_url, stats)
VALUES 
  (gen_random_uuid(), 'Arda Güler', 'Orta Saha', 'Teknik kapasitesi yüksek, oyun kurucu.', null, '{"matches": 24, "goals": 8, "assists": 12, "rating": 9.1}'),
  (gen_random_uuid(), 'Kerem Aktürkoğlu', 'Forvet', 'Hızlı ve yetenekli kanat oyuncusu.', null, '{"matches": 31, "goals": 15, "assists": 7, "rating": 8.7}'),
  (gen_random_uuid(), 'Ferdi Kadıoğlu', 'Defans', 'Modern bek oyuncusu, her iki kanatta da oynar.', null, '{"matches": 42, "goals": 3, "assists": 10, "rating": 8.5}'),
  (gen_random_uuid(), 'Altay Bayındır', 'Kaleci', 'Refleksleri güçlü, kalede güven verir.', null, '{"matches": 15, "goals": 0, "assists": 0, "rating": 8.2}'),
  (gen_random_uuid(), 'Hakan Çalhanoğlu', 'Orta Saha', 'Duran top ustası, oyunun her yerinde.', null, '{"matches": 50, "goals": 12, "assists": 18, "rating": 9.4}');

-- Skills (Yetenekler) genelde stats içinde tutulabilir veya ayrı kolon olabilir. 
-- Mevcut şemada stats jsonb olarak kullanılıyor.
