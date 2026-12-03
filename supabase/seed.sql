-- =====================================================================
-- teach'u · seed.sql (demo data)
-- Run AFTER migrations/001_init.sql, in Supabase → SQL Editor.
--
-- BEFORE YOU RUN: change the demo password on the line marked >>> below.
-- Do it in the SQL editor only. Don't commit your password back to the repo,
-- because the repo is public.
--
-- Creates 9 login accounts (email / that password):
--   tutors   clement@teachu.test   callysta@teachu.test   given@teachu.test
--            elizabeth@teachu.test charlene@teachu.test   daniela@teachu.test
--   students siswa1@teachu.test    siswa2@teachu.test     siswa3@teachu.test
-- Running it twice is harmless (existing rows are skipped).
-- =====================================================================

create or replace function pg_temp.seed_user(p_id uuid, p_email text, p_password text, p_meta jsonb)
returns void language plpgsql as $$
begin
  if exists (select 1 from auth.users where id = p_id) then
    return;
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, p_meta, now(), now(),
    '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), p_id, p_id::text, 'email',
    jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
    now(), now(), now()
  );
  -- the on_auth_user_created trigger creates the matching public.profiles row
end;
$$;

do $$
declare
  demo_password text := 'GANTI_DULU';   -- >>> change this before running
begin
  if demo_password = 'GANTI_DULU' or length(demo_password) < 8 then
    raise exception 'Ganti demo_password dulu (minimal 8 karakter) sebelum menjalankan seed.sql';
  end if;

  -- tutors (live)
  perform pg_temp.seed_user('a0000000-0000-4000-8000-000000000001', 'clement@teachu.test',   demo_password, '{"role":"tutor","full_name":"Clement","username":"clement"}');
  perform pg_temp.seed_user('a0000000-0000-4000-8000-000000000002', 'callysta@teachu.test',  demo_password, '{"role":"tutor","full_name":"Callysta","username":"callysta"}');
  perform pg_temp.seed_user('a0000000-0000-4000-8000-000000000003', 'given@teachu.test',     demo_password, '{"role":"tutor","full_name":"Given","username":"given"}');
  -- tutors (coming soon)
  perform pg_temp.seed_user('a0000000-0000-4000-8000-000000000004', 'elizabeth@teachu.test', demo_password, '{"role":"tutor","full_name":"Elizabeth","username":"elizabeth"}');
  perform pg_temp.seed_user('a0000000-0000-4000-8000-000000000005', 'charlene@teachu.test',  demo_password, '{"role":"tutor","full_name":"Charlene","username":"charlene"}');
  perform pg_temp.seed_user('a0000000-0000-4000-8000-000000000006', 'daniela@teachu.test',   demo_password, '{"role":"tutor","full_name":"Daniela","username":"daniela"}');
  -- students (placeholder names)
  perform pg_temp.seed_user('b0000000-0000-4000-8000-000000000001', 'siswa1@teachu.test', demo_password, '{"role":"student","full_name":"Kevin","username":"siswa1","grade":"10","school":"SMAK PENABUR Gading Serpong"}');
  perform pg_temp.seed_user('b0000000-0000-4000-8000-000000000002', 'siswa2@teachu.test', demo_password, '{"role":"student","full_name":"[Siswa 2]","username":"siswa2","grade":"8","school":"[Nama Sekolah]"}');
  perform pg_temp.seed_user('b0000000-0000-4000-8000-000000000003', 'siswa3@teachu.test', demo_password, '{"role":"student","full_name":"[Siswa 3]","username":"siswa3","grade":"7","school":"[Nama Sekolah]"}');
end;
$$;

-- ---------------------------------------------------------------------
-- tutor profiles (bios are placeholders: each tutor writes their own)
-- ---------------------------------------------------------------------
insert into public.tutor_profiles (id, bio, subjects, grades, modes, price_from, whatsapp, is_public) values
  ('a0000000-0000-4000-8000-000000000001', 'I am a tutor because I believe anyone can do anything, as long as they put their mind to it. I may not be the best, but I''m sure I''m good, which is why I wanna help the ones that want to learn.', '{Biologi}',            '7–10', '{Online,Onsite}', 39999, null, true),
  ('a0000000-0000-4000-8000-000000000002', '[Bio Callysta: 2–3 kalimat pakai gaya bicaramu sendiri.]',  '{Matematika}',         '7–10', '{Online,Onsite}', 49999, null, true),
  ('a0000000-0000-4000-8000-000000000003', '[Bio Given: 2–3 kalimat pakai gaya bicaramu sendiri.]',     '{Programming}',        '7–10', '{Online}',        39999, null, true),
  ('a0000000-0000-4000-8000-000000000004', '[Bio Elizabeth]', '{Fisika}',             '7–10', '{Online}', 44999, null, true),
  ('a0000000-0000-4000-8000-000000000005', '[Bio Charlene]',  '{Art}',                '7–10', '{Onsite}', 34999, null, true),
  ('a0000000-0000-4000-8000-000000000006', '[Bio Daniela]',   '{"Art – Crocheting"}', '7–10', '{Onsite}', 59999, null, true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- who teaches whom
-- ---------------------------------------------------------------------
insert into public.tutor_students (tutor_id, student_id) values
  ('a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001'),  -- Callysta → Kevin
  ('a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001'),  -- Given    → Kevin
  ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002'),  -- Clement  → Siswa 2
  ('a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),  -- Callysta → Siswa 2
  ('a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003')   -- Given    → Siswa 3
on conflict do nothing;

-- ---------------------------------------------------------------------
-- lessons (6 done in Nov/early Dec, 2 scheduled)
-- ---------------------------------------------------------------------
insert into public.lessons (id, student_id, tutor_id, subject, topic, date, start_time, end_time, mode, status, summary, tutor_note, homework, quiz_score) values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002',
   'Matematika', 'Persamaan kuadrat', '2026-11-19', '16:00', '17:30', 'Online', 'done',
   array['Faktorisasi', 'Melengkapkan kuadrat sempurna', 'Rumus ABC'],
   'Titik awal yang bagus. Masih suka ketuker tanda pas pakai rumus ABC.', 'LKS hal. 30 no. 1–10', 70),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002',
   'Matematika', 'Fungsi kuadrat & grafik', '2026-12-02', '16:00', '17:30', 'Online', 'done',
   array['Bentuk umum f(x) = ax² + bx + c dan arti nilai a', 'Titik puncak: x = −b/2a', 'Menggambar grafik dari akar, sumbu simetri, dan titik potong sumbu y'],
   'Udah lancar cari titik puncak. Latihan 5 soal lagi biar makin pede.', 'LKS hal. 42 no. 1–5', 85),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003',
   'Programming', 'Dasar Python: variabel & tipe data', '2026-11-26', '19:00', '20:30', 'Online', 'done',
   array['Variabel dan cara menamainya', 'int, float, str, bool', 'input() dan print()'],
   'Cepat nangkep. Perhatikan beda = dan ==.', 'Bikin program kalkulator sederhana', 80),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001',
   'Biologi', 'Sistem pencernaan manusia', '2026-11-25', '15:00', '16:30', 'Onsite', 'done',
   array['Organ pencernaan dari mulut sampai usus besar', 'Pencernaan mekanik vs kimiawi', 'Enzim dan fungsinya'],
   'Hafalan enzim udah oke, tinggal urutan organnya.', 'Gambar & beri label sistem pencernaan', 78),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002',
   'Matematika', 'Pecahan & persen', '2026-11-28', '16:00', '17:30', 'Online', 'done',
   array['Menyederhanakan pecahan', 'Ubah pecahan ↔ desimal ↔ persen', 'Soal cerita diskon'],
   'Soal cerita diskon masih perlu latihan.', 'Latihan persen 1–10', 72),
  ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003',
   'Programming', 'Logika if-else pakai Scratch', '2026-11-29', '10:00', '11:30', 'Onsite', 'done',
   array['Blok kondisi if dan if-else', 'Operator perbandingan', 'Bikin game tebak angka'],
   'Kreatif banget! Game tebak angkanya jalan.', 'Tambah fitur skor di game tebak angka', 88),
  ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002',
   'Matematika', 'Review PAS: fungsi kuadrat', '2026-12-06', '15:00', '16:30', 'Online', 'scheduled',
   '{}', null, null, null),
  ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001',
   'Biologi', 'Review PAS: sistem organ', '2026-12-09', '16:00', '17:30', 'Onsite', 'scheduled',
   '{}', null, null, null)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- exams (3 with scores, 3 upcoming 8–15 Dec 2026)
-- ---------------------------------------------------------------------
insert into public.exams (id, student_id, created_by, type, subject, date, scope, score) values
  ('d0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'UH',  'Matematika',  '2026-10-15', 'Persamaan linear', 64),
  ('d0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'PTS', 'Matematika',  '2026-10-28', 'Bab 1–3', 78),
  ('d0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'UH',  'Biologi',     '2026-11-12', 'Sistem gerak', 75),
  ('d0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'PAS', 'Matematika',  '2026-12-08', 'Fungsi & persamaan kuadrat', null),
  ('d0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'PAS', 'Biologi',     '2026-12-10', 'Sistem organ manusia', null),
  ('d0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003', 'PAS', 'Programming', '2026-12-15', 'Algoritma & logika dasar', null)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- resources (PDFs: node scripts/make-seed-pdfs.mjs, then scripts/upload-seed-pdfs.mjs)
-- ---------------------------------------------------------------------
insert into public.resources (id, title, type, subject, grade, file_path, size_bytes, lesson_id, uploaded_by) values
  ('e0000000-0000-4000-8000-000000000001', 'Ringkasan Fungsi Kuadrat',          'materi',     'Matematika',  '10', 'demo/ringkasan-fungsi-kuadrat.pdf',   1933, 'c0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000002', 'Persamaan Kuadrat Lengkap',         'materi',     'Matematika',  '10', 'demo/persamaan-kuadrat.pdf',          1802, 'c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000003', 'Peta Konsep Sistem Pencernaan',     'materi',     'Biologi',     '8',  'demo/sistem-pencernaan.pdf',          1951, 'c0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000001'),
  ('e0000000-0000-4000-8000-000000000004', 'Cheat Sheet Python Dasar',          'materi',     'Programming', '10', 'demo/cheat-sheet-python.pdf',         1784, 'c0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003'),
  ('e0000000-0000-4000-8000-000000000005', 'PTS Ganjil Matematika 2025',        'past_paper', 'Matematika',  '10', 'demo/pts-matematika-2025.pdf',        1912, null, 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000006', 'PAS Ganjil Biologi 2025',           'past_paper', 'Biologi',     '8',  'demo/pas-biologi-2025.pdf',          1848, null, 'a0000000-0000-4000-8000-000000000001'),
  ('e0000000-0000-4000-8000-000000000007', '20 Soal Fungsi Kuadrat',            'latihan',    'Matematika',  '10', 'demo/latihan-fungsi-kuadrat.pdf',     2027, null, 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000008', 'Latihan Logika If-Else',            'latihan',    'Programming', '7',  'demo/latihan-if-else.pdf',            1873, 'c0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000003')
on conflict (id) do nothing;
