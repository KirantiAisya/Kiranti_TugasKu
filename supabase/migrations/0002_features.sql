-- 0002_features.sql — Sub-tugas, mata kuliah, link pengumpulan
--
-- Jalankan file ini SATU KALI di Supabase SQL Editor setelah 0001_init.sql
-- (dan setelah seed.sql bila memakai akun demo), atau lewat Supabase CLI:
--   supabase db push
--
-- Semua perubahan bersifat aditif sehingga tugas lama tetap aman.

-- ============================================================================
-- 1. Mata kuliah (courses)
-- ============================================================================

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 150),
  color text not null default '#2563eb'
    check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create index if not exists courses_user_name_idx
  on public.courses (user_id, name);

alter table public.courses enable row level security;

drop policy if exists courses_select_own on public.courses;
drop policy if exists courses_insert_own on public.courses;
drop policy if exists courses_update_own on public.courses;
drop policy if exists courses_delete_own on public.courses;

create policy courses_select_own on public.courses
  for select to authenticated using (user_id = (select auth.uid()));

create policy courses_insert_own on public.courses
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy courses_update_own on public.courses
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy courses_delete_own on public.courses
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.courses to authenticated;

-- ============================================================================
-- 2. Kolom baru pada tasks: relasi mata kuliah + link pengumpulan
-- ============================================================================

alter table public.tasks
  add column if not exists course_id uuid
    references public.courses(id) on delete set null;

alter table public.tasks
  add column if not exists submission_url text;

create index if not exists tasks_course_idx on public.tasks (course_id);

-- Hanya izinkan URL http/https (kosong/null tetap boleh).
alter table public.tasks drop constraint if exists tasks_submission_url_check;
alter table public.tasks
  add constraint tasks_submission_url_check
  check (submission_url is null or submission_url ~* '^https?://');

-- Backfill mata kuliah dari data tugas lama (course_name) agar badge berwarna
-- langsung tampil tanpa perlu mengubah tugas satu per satu.
with distinct_courses as (
  select distinct user_id, course_name
    from public.tasks
   where course_name is not null
     and char_length(trim(course_name)) > 0
), numbered as (
  select user_id, course_name,
         row_number() over (partition by user_id order by course_name) as rn
    from distinct_courses
), palette as (
  select array[
    '#2563eb', '#7c3aed', '#db2777', '#ea580c',
    '#0891b2', '#16a34a', '#ca8a04', '#475569'
  ] as colors
)
insert into public.courses (user_id, name, color)
select n.user_id,
       n.course_name,
       p.colors[1 + ((n.rn::int - 1) % array_length(p.colors, 1))]
  from numbered n
 cross join palette p
on conflict (user_id, name) do nothing;

update public.tasks t
   set course_id = c.id
  from public.courses c
 where t.course_id is null
   and c.user_id = t.user_id
   and c.name = t.course_name;

-- ============================================================================
-- 3. Sub-tugas / checklist (subtasks)
-- ============================================================================

create table if not exists public.subtasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  is_completed boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists subtasks_task_position_idx
  on public.subtasks (task_id, position, created_at);

alter table public.subtasks enable row level security;

drop policy if exists subtasks_select_own on public.subtasks;
drop policy if exists subtasks_insert_own on public.subtasks;
drop policy if exists subtasks_update_own on public.subtasks;
drop policy if exists subtasks_delete_own on public.subtasks;

create policy subtasks_select_own on public.subtasks
  for select to authenticated using (
    exists (
      select 1 from public.tasks t
       where t.id = subtasks.task_id
         and t.user_id = (select auth.uid())
    )
  );

create policy subtasks_insert_own on public.subtasks
  for insert to authenticated with check (
    exists (
      select 1 from public.tasks t
       where t.id = subtasks.task_id
         and t.user_id = (select auth.uid())
    )
  );

create policy subtasks_update_own on public.subtasks
  for update to authenticated
  using (
    exists (
      select 1 from public.tasks t
       where t.id = subtasks.task_id
         and t.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.tasks t
       where t.id = subtasks.task_id
         and t.user_id = (select auth.uid())
    )
  );

create policy subtasks_delete_own on public.subtasks
  for delete to authenticated using (
    exists (
      select 1 from public.tasks t
       where t.id = subtasks.task_id
         and t.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on public.subtasks to authenticated;

-- ============================================================================
-- 4. Segarkan view tasks_with_status agar menyertakan kolom baru
--    (kolom baru pada tabel tidak otomatis muncul di view lama)
-- ============================================================================

drop view if exists public.tasks_with_status;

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

grant select on public.tasks_with_status to authenticated;

-- Selesai. Verifikasi cepat:
--   select * from public.courses limit 5;
--   select * from public.subtasks limit 5;
--   select id, title, course_id, submission_url from public.tasks limit 5;
