# TugasKu — Aplikasi Pencatatan Tugas Kuliah

Next.js (App Router, TypeScript) + Supabase (Auth, Postgres, RLS) sesuai
`PRD & Rancangan Database — Aplikasi Pencatatan Tugas Kuliah.md`.

## Fitur

- Login email + password (Supabase Auth), rute dilindungi `proxy.ts`
- **Daftar akun baru** di `/register` (nama, email, password) — akun lama tidak
  punya password karena dibuat langsung di database, jadi wajib daftar dulu.
  Catatan: Supabase memblokir domain contoh (`example.com`, `test.com`,
  `email.com`, `*.test`) saat pendaftaran — pakai email asli.
- Dashboard daftar tugas terurut deadline terdekat, ringkasan jumlah aktif /
  mendekati deadline / terlewat
- Badge status deadline: Aman (hijau), Mendekati Deadline (kuning), Terlewat
  (merah), Selesai (abu-abu) — ambang 48 jam (`NEAR_DEADLINE_HOURS`)
- Tambah / edit / hapus tugas, alur status belum → dikerjakan → selesai
  (timestamp diisi trigger database)
- Toggle **Sembunyikan tugas selesai** tersimpan di URL (`?hide_done=1`)

## Setup

### 1. Supabase

1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** dan jalankan isi
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
   (atau `supabase db reset` bila memakai Supabase CLI lokal).
3. Jalankan isi [`supabase/seed.sql`](supabase/seed.sql) untuk akun demo:

   - Email: `mahasiswa@example.com`
   - Password: `Password123!`

4. Ambil **Project URL** dan **anon key** dari
   *Project Settings → API*.

### 2. Environment variables

Salin `.env.example` menjadi `.env.local` lalu isi:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### 3. Jalankan

```bash
npm install
npm run dev
```

Buka <http://localhost:3000/dashboard> (otomatis diarahkan ke `/login`).

## Struktur

```
app/
  (auth)/login/            # halaman login
  (auth)/register/         # halaman daftar akun baru
  (app)/dashboard/         # daftar tugas + ringkasan + filter
  (app)/tasks/             # new, [id], [id]/edit + server actions
components/                # TaskCard, TaskForm, DeadlineBadge, dll.
lib/                       # deadline, format WIB, validasi zod, supabase client
supabase/                  # migrations + seed.sql
proxy.ts                   # proteksi rute (pengganti middleware.ts di Next 16)
```
