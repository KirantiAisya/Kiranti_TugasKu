-- ============================================================================
-- SETUP LENGKAP KALATUGAS — jalankan SATU KALI di Supabase SQL Editor
--
-- Isi: (1) bersihkan skema lama, (2) migrasi PRD 0001_init, (3) seed akun demo.
-- Setelah script ini selesai, jalankan supabase/migrations/0002_features.sql
-- untuk menambahkan tabel courses, subtasks, dan kolom baru pada tasks.
-- Akun setelah seed:
--   Email    : mahasiswa@example.com
--   Password : Password123!
-- ============================================================================

-- ============================================================================
-- BAGIAN 1 — Bersihkan skema yang sudah ada (tasks, profiles, reminders, dll)
-- ============================================================================

-- Fungsi / RPC lama
do $$
declare r record;
begin
  for r in
    select oid::regprocedure as sig
      from pg_proc
     where pronamespace = 'public'::regnamespace
       and proname in ('mark_task_viewed', 'claim_due_reminders', 'handle_new_user')
  loop
    execute format('drop function %s cascade', r.sig);
  end loop;
end $$;

-- Tabel lama
drop table if exists public.subtasks cascade;
drop table if exists public.reminders cascade;
drop table if exists public.tasks cascade;
drop table if exists public.courses cascade;
drop table if exists public.profiles cascade;

-- View lama (bila ada)
drop view if exists public.tasks_with_status cascade;

-- Trigger di auth.users (skema lama), lalu function-nya
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user cascade;

-- Enum lama — dihapus hanya bila labelnya milik skema sebelumnya
do $$
declare r record;
begin
  for r in
    select t.typname
      from pg_type t
      join pg_enum e on e.enumtypid = t.oid
      join pg_namespace n on n.oid = t.typnamespace
     where n.nspname = 'public'
     group by t.oid, t.typname
    having array_agg(e.enumlabel::text order by e.enumsortorder) in
           (array['mandiri', 'kelompok', 'projek'],
            array['belum', 'dikerjakan', 'selesai'])
  loop
    execute format('drop type public.%I', r.typname);
  end loop;
end $$;

-- ============================================================================
-- BAGIAN 2 — Migrasi PRD (sama dengan supabase/migrations/0001_init.sql)
-- ============================================================================

-- Enum
create type public.task_category as enum ('mandiri', 'kelompok', 'projek');
create type public.task_status as enum ('belum_dikerjakan', 'dikerjakan', 'selesai');

-- Profil pengguna
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  notify_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- Tugas
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  course_name text not null check (char_length(course_name) between 1 and 150),
  category public.task_category not null default 'mandiri',
  notes text,                         -- Catatan / Link Referensi
  given_at timestamptz not null default now(),
  deadline_at timestamptz not null,
  status public.task_status not null default 'belum_dikerjakan',
  started_at timestamptz,             -- tanggal dikerjakan
  progress_note text,                 -- catatan progres
  completed_at timestamptz,           -- tanggal selesai
  last_viewed_at timestamptz,         -- tanggal lihat
  h2_notified_at timestamptz,         -- penanda notifikasi H-2 sudah terkirim
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deadline_after_given check (deadline_at >= given_at)
);

create index tasks_user_status_deadline_idx
  on public.tasks (user_id, status, deadline_at);

-- Trigger: updated_at, tanggal dikerjakan/selesai, reset notifikasi saat deadline berubah
create or replace function public.handle_task_changes()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();

  if new.status = 'dikerjakan' and new.started_at is null then
    new.started_at := now();
  end if;

  if new.status = 'selesai' and new.completed_at is null then
    new.completed_at := now();
  elsif new.status <> 'selesai' then
    new.completed_at := null;
  end if;

  if tg_op = 'UPDATE' and new.deadline_at is distinct from old.deadline_at then
    new.h2_notified_at := null;
  end if;

  return new;
end;
$$;

create trigger tasks_before_write
  before insert or update on public.tasks
  for each row execute function public.handle_task_changes();

-- View status deadline (selalu dihitung dari waktu saat ini)
create view public.tasks_with_status
with (security_invoker = true) as
select
  t.*,
  case
    when t.status = 'selesai' then 'selesai'
    when t.deadline_at < now() then 'terlewat'
    when t.deadline_at <= now() + interval '48 hours' then 'mendekati_deadline'
    else 'aman'
  end as deadline_status
from public.tasks t;

-- Profil otomatis saat user baru dibuat
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy tasks_select_own on public.tasks
  for select to authenticated using (user_id = (select auth.uid()));

create policy tasks_insert_own on public.tasks
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy tasks_update_own on public.tasks
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy tasks_delete_own on public.tasks
  for delete to authenticated using (user_id = (select auth.uid()));

-- ============================================================================
-- BAGIAN 3 — Seed (sama dengan supabase/seed.sql)
-- ============================================================================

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

-- Selesai. Cek: select count(*) from public.tasks;  (harus 4)
