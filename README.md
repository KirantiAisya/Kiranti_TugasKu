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
- Notifikasi H-2 lewat email (Vercel Cron → `/api/cron/notify-h2` + Resend)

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
SUPABASE_SERVICE_ROLE_KEY=   # server only, untuk cron
RESEND_API_KEY=              # opsional saat development
RESEND_FROM=                 # opsional
CRON_SECRET=                 # bebas string acak
```

### 3. Jalankan

```bash
npm install
npm run dev
```

Buka <http://localhost:3000/dashboard> (otomatis diarahkan ke `/login`).

### 4. Notifikasi H-2 (produksi)

- `vercel.json` sudah menjadwalkan cron tiap jam ke `/api/cron/notify-h2`.
- Set environment variable `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, dan
  `RESEND_API_KEY` di Vercel.
- Verifikasi domain pengirim di Resend, lalu isi `RESEND_FROM`.

## Struktur

```
app/
  (auth)/login/            # halaman login
  (auth)/register/         # halaman daftar akun baru
  (app)/dashboard/         # daftar tugas + ringkasan + filter
  (app)/tasks/             # new, [id], [id]/edit + server actions
  api/cron/notify-h2/      # endpoint cron (server only)
components/                # TaskCard, TaskForm, DeadlineBadge, dll.
lib/                       # deadline, format WIB, validasi zod, supabase client
supabase/                  # migrations + seed.sql
proxy.ts                   # proteksi rute (pengganti middleware.ts di Next 16)
```
