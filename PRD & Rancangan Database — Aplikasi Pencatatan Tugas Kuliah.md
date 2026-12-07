# PRD & Rancangan Database — Aplikasi Pencatatan Tugas Kuliah

Stack: Next.js (App Router, TypeScript) + Supabase (Auth, Postgres, RLS)

## 1. Ringkasan Produk

Aplikasi web untuk mencatat tugas kuliah, memantau status deadline secara visual, dan tidak lupa mengerjakan tugas. Pengguna login dengan email dan password, lalu mengelola tugasnya sendiri melalui dashboard.

**Tujuan**

- Semua tugas kuliah tercatat di satu tempat dengan deadline yang jelas.
- Status deadline terlihat sekilas lewat badge warna.
- Tugas selesai bisa disembunyikan agar dashboard fokus pada yang aktif.
- Pengguna diingatkan lewat email saat deadline tinggal H-2.

**Di luar cakupan (versi 1)**: kolaborasi tugas kelompok antar-akun, aplikasi mobile native, sinkronisasi kalender, upload file lampiran.

## 2. Pengguna

Mahasiswa yang mencatat tugasnya sendiri. Setiap pengguna hanya bisa melihat dan mengubah data miliknya (dijamin lewat Row Level Security).

## 3. Kebutuhan Fungsional

### 3.1 Autentikasi (FR-01)

- Login dengan email + password (Supabase Auth). Email juga dipakai untuk notifikasi deadline.
- Halaman dashboard dan semua rute tugas diproteksi middleware; pengguna belum login diarahkan ke /login.
- Logout tersedia di navigasi.

### 3.2 Dashboard Daftar Tugas (FR-02)

- Menampilkan daftar tugas diurutkan deadline terdekat.
- Setiap tugas menampilkan: judul, mata kuliah, kategori, deadline, dan badge status deadline.
- Format tanggal **dd/mm/yyyy HH:mm** (zona waktu Asia/Jakarta, contoh: 12/12/2026 23:59).
- Ringkasan di bagian atas: jumlah tugas aktif, jumlah Mendekati Deadline, jumlah Terlewat.
- Aksi per tugas: edit, tandai dikerjakan, tandai selesai, hapus (dengan konfirmasi).

### 3.3 Badge Status Deadline (FR-03)

| Status | Warna badge | Aturan |
| --- | --- | --- |
| Aman | Hijau | Belum selesai, deadline lebih dari 48 jam lagi |
| Mendekati Deadline | Kuning/oranye | Belum selesai, deadline dalam 48 jam ke depan (H-2) |
| Terlewat | Merah | Belum selesai, deadline sudah lewat |
| Selesai | Abu-abu | Status tugas = selesai (badge deadline tidak dihitung) |

Ambang 48 jam disimpan sebagai konstanta (`NEAR_DEADLINE_HOURS = 48`) sehingga mudah diubah dan selaras dengan notifikasi H-2. Status dihitung dari waktu saat ini, bukan disimpan di tabel, sehingga selalu akurat.

### 3.4 Form Tambah dan Edit Tugas (FR-04)

| Field | Tipe | Wajib | Catatan |
| --- | --- | --- | --- |
| Judul Tugas | teks, maks 200 karakter | Ya |  |
| Mata Kuliah | teks bebas | Ya | Diisi bebas lewat form |
| Catatan / Link Referensi | teks panjang | Tidak | URL otomatis dibuat bisa diklik di tampilan detail |
| Tanggal Deadline | tanggal + jam | Ya | Input dd/mm/yyyy dan jam; disimpan UTC |

Field tambahan yang sudah ada di skema dengan nilai bawaan (bisa diedit di form edit): kategori (tugas mandiri, tugas kelompok, tugas projek) dan tanggal tugas diberikan (bawaan: saat dibuat). Validasi: deadline tidak boleh lebih awal dari tanggal diberikan. Form yang sama dipakai untuk tambah dan edit.

### 3.5 Filter Tugas Selesai (FR-05)

- Toggle **Sembunyikan tugas selesai** di dashboard.
- Status toggle disimpan di URL (`?hide_done=1`) agar bertahan saat refresh dan bisa dibagikan.
- Saat aktif, query menyaring `status <> 'selesai'`; ringkasan jumlah tetap dihitung dari tugas aktif.

### 3.5.1 Alur Status Tugas (FR-06)

Belum dikerjakan → Dikerjakan → Selesai. Saat status berubah, kolom waktu terisi otomatis oleh trigger database: `started_at` (tanggal dikerjakan), `completed_at` (tanggal selesai). Catatan progres bisa diedit saat tugas berstatus dikerjakan.

### 3.6 Notifikasi H-2 (FR-07)

- Email dikirim sekali per tugas ketika tugas belum selesai dan deadline tinggal 48 jam atau kurang.
- Dijalankan oleh job terjadwal setiap jam: Vercel Cron memanggil route `/api/cron/notify-h2` (dilindungi header `Authorization: Bearer CRON_SECRET`), memakai service role key dan Resend untuk pengiriman email.
- Setelah terkirim, `h2_notified_at` diisi agar tidak dikirim berulang. Jika deadline diedit, kolom ini di-reset oleh trigger sehingga notifikasi bisa terkirim lagi.
- Pengguna dapat menonaktifkan notifikasi lewat `profiles.notify_enabled`.

## 4. Struktur Halaman

| Rute | Fungsi |
| --- | --- |
| /login | Form login email + password |
| /dashboard | Daftar tugas, ringkasan, badge, filter |
| /tasks/new | Form tambah tugas |
| /tasks/\[id\]/edit | Form edit tugas |
| /tasks/\[id\] | Detail tugas, catatan/link, catatan progres |
| /api/cron/notify-h2 | Endpoint job notifikasi (server only) |

## 5. Arsitektur dan Struktur Proyek

```
app/
  (auth)/login/page.tsx
  (app)/dashboard/page.tsx
  (app)/tasks/new/page.tsx
  (app)/tasks/[id]/page.tsx
  (app)/tasks/[id]/edit/page.tsx
  api/cron/notify-h2/route.ts
components/
  TaskCard.tsx, DeadlineBadge.tsx, TaskForm.tsx, HideDoneToggle.tsx
lib/
  supabase/{client,server,middleware}.ts
  deadline.ts        // hitung status + konstanta ambang
  format.ts          // format dd/MM/yyyy HH:mm
middleware.ts        // proteksi rute
supabase/
  migrations/0001_init.sql
  seed.sql
```

Paket utama: `@supabase/supabase-js`, `@supabase/ssr`, `date-fns`, `date-fns-tz`, `zod`, `react-hook-form`, Tailwind CSS.

Format tanggal (lib/format.ts):

```ts
import { formatInTimeZone } from 'date-fns-tz';

export const formatWIB = (iso: string) =>
  formatInTimeZone(new Date(iso), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm');
```

Status deadline (lib/deadline.ts):

```ts
export const NEAR_DEADLINE_HOURS = 48;

export type DeadlineStatus = 'aman' | 'mendekati_deadline' | 'terlewat' | 'selesai';

export function getDeadlineStatus(deadlineAt: string, status: string, now = new Date()): DeadlineStatus {
  if (status === 'selesai') return 'selesai';
  const diffMs = new Date(deadlineAt).getTime() - now.getTime();
  if (diffMs < 0) return 'terlewat';
  if (diffMs <= NEAR_DEADLINE_HOURS * 3600 * 1000) return 'mendekati_deadline';
  return 'aman';
}
```

## 6. Rancangan Database

Relasi: `auth.users` (1) → (1) `profiles`, dan `auth.users` (1) → (N) `tasks`.

| Tabel | Kolom utama |
| --- | --- |
| profiles | id (PK, FK auth.users), full\_name, email, notify\_enabled, created\_at |
| tasks | id (PK), user\_id (FK), title, course\_name, category, notes, given\_at, deadline\_at, status, started\_at, progress\_note, completed\_at, last\_viewed\_at, h2\_notified\_at, created\_at, updated\_at |

Semua waktu memakai `timestamptz` (disimpan UTC, ditampilkan WIB).

### 6.1 Migrasi: supabase/migrations/0001\_init.sql

```sql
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

create policy 'profiles_select_own' on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy 'profiles_update_own' on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy 'tasks_select_own' on public.tasks
  for select to authenticated using (user_id = (select auth.uid()));

create policy 'tasks_insert_own' on public.tasks
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy 'tasks_update_own' on public.tasks
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy 'tasks_delete_own' on public.tasks
  for delete to authenticated using (user_id = (select auth.uid()));
```

> Catatan: di PostgreSQL nama policy ditulis dengan tanda kutip ganda (misalnya "tasks\_select\_own"). Di dokumen ini ditulis dengan kutip tunggal agar tampil rapi; saat menyalin ke file SQL, ganti menjadi kutip ganda, atau cukup hapus tanda kutipnya karena nama tanpa spasi tidak wajib dikutip.

### 6.2 Query yang dipakai aplikasi

Dashboard (dengan filter sembunyikan selesai):

```ts
let query = supabase
  .from('tasks_with_status')
  .select('*')
  .order('deadline_at', { ascending: true });

if (hideDone) query = query.neq('status', 'selesai');

const { data } = await query;
```

Job notifikasi H-2 (service role, di route handler):

```sql
select t.id, t.title, t.course_name, t.deadline_at, p.email
from public.tasks t
join public.profiles p on p.id = t.user_id
where t.status <> 'selesai'
  and t.h2_notified_at is null
  and t.deadline_at > now()
  and t.deadline_at <= now() + interval '48 hours'
  and p.notify_enabled;
```

Setelah email terkirim: `update tasks set h2_notified_at = now() where id = ...`.

## 7. Seed Database (Login)

File: `supabase/seed.sql`. Berjalan otomatis lewat `supabase db reset` (Supabase lokal), atau tempel ke SQL Editor untuk proyek Supabase di cloud setelah migrasi dijalankan.

**Akun seed**

- Email: `mahasiswa@example.com`
- Password: `Password123!`

Ganti email dan password sebelum dipakai di lingkungan produksi.

```sql
-- supabase/seed.sql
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
```

Catatan teknis seed: kolom `email` di `auth.identities` bersifat generated sehingga tidak diisi manual; struktur tabel `auth` dapat berbeda antar versi Supabase, jadi jalankan seed pada versi CLI yang sama dengan proyek Anda. Trigger `on_auth_user_created` otomatis membuat baris `profiles` untuk akun seed.

## 8. Kebutuhan Non-Fungsional

- **Keamanan**: RLS aktif di semua tabel; service role key hanya dipakai di server (route cron), tidak pernah dikirim ke browser; endpoint cron memverifikasi `CRON_SECRET`.
- **Zona waktu**: simpan UTC, tampilkan Asia/Jakarta (WIB).
- **Performa**: dashboard memuat kurang dari 2 detik untuk hingga 500 tugas per pengguna (indeks `user_id, status, deadline_at`).
- **Responsif**: nyaman dipakai di layar HP.
- **Aksesibilitas**: badge menampilkan teks status, bukan hanya warna.

## 9. Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only
RESEND_API_KEY=
CRON_SECRET=
```

Jadwal Vercel Cron (vercel.json): `{ 'crons': [{ 'path': '/api/cron/notify-h2', 'schedule': '0 * * * *' }] }` (tulis dengan kutip ganda pada file JSON asli).

## 10. Kriteria Penerimaan

- Pengguna seed dapat login dan hanya melihat tugas miliknya.
- Badge tampil Aman (hijau), Mendekati Deadline (kuning), Terlewat (merah) sesuai aturan, lengkap dengan tanggal dd/mm/yyyy dan jam.
- Tugas dapat ditambah dan diedit lewat form dengan empat field utama; validasi berjalan.
- Toggle sembunyikan tugas selesai bekerja dan bertahan setelah refresh.
- Email H-2 terkirim satu kali per tugas, dan terkirim ulang bila deadline diubah.

## 11. Urutan Pengerjaan yang Disarankan

1. Setup proyek Next.js + Supabase client, jalankan migrasi dan seed.
2. Halaman login dan middleware proteksi rute.
3. Dashboard + DeadlineBadge + filter.
4. Form tambah/edit tugas dan aksi status.
5. Job notifikasi H-2.
6. Pengujian dan deploy ke Vercel.
