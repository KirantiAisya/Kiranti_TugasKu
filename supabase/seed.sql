-- supabase/seed.sql
-- Berjalan otomatis lewat `supabase db reset` (Supabase lokal), atau tempel ke
-- SQL Editor proyek Supabase cloud setelah migrasi dijalankan.
--
-- Akun seed:
--   Email    : mahasiswa@example.com
--   Password : Password123!
-- Ganti email dan password sebelum dipakai di lingkungan produksi.

create extension if not exists pgcrypto with schema extensions;

do $$
declare
  v_user_id uuid := '11111111-1111-1111-1111-111111111111';
begin
  -- Akun login
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', v_user_id,
    'authenticated', 'authenticated',
    'mahasiswa@example.com',
    extensions.crypt('Password123!', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Mahasiswa Demo"}',
    now(), now(),
    '', '', '', ''
  )
  on conflict (id) do nothing;

  -- Identitas email (wajib agar login email + password berfungsi)
  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider,
    last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(), v_user_id, v_user_id::text,
    jsonb_build_object('sub', v_user_id::text, 'email', 'mahasiswa@example.com',
                       'email_verified', true),
    'email', now(), now(), now()
  )
  on conflict do nothing;

  -- Contoh tugas untuk semua status badge
  insert into public.tasks
    (user_id, title, course_name, category, notes, given_at, deadline_at, status, started_at, completed_at)
  values
    (v_user_id, 'Makalah Pengantar Bisnis', 'Pengantar Bisnis', 'mandiri',
     'Referensi: https://scholar.google.com', now() - interval '2 days', now() + interval '6 days', 'belum_dikerjakan', null, null),
    (v_user_id, 'Laporan Praktikum Basis Data', 'Basis Data', 'kelompok',
     'Template ada di LMS', now() - interval '5 days', now() + interval '1 day', 'dikerjakan', now() - interval '1 day', null),
    (v_user_id, 'Quiz Statistika Bab 3', 'Statistika', 'mandiri',
     null, now() - interval '4 days', now() - interval '1 day', 'belum_dikerjakan', null, null),
    (v_user_id, 'Proyek Aplikasi Mobile', 'Pemrograman Mobile', 'projek',
     'Repo: https://github.com', now() - interval '20 days', now() - interval '3 days', 'selesai', now() - interval '10 days', now() - interval '4 days');
end $$;
