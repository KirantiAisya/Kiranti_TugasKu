-- 0001_init.sql — skema awal KalaTugas (lihat PRD bagian 6.1)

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
