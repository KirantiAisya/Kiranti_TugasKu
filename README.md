# KalaTugas — Aplikasi Pencatatan Tugas Kuliah Bernuansa Quest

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
- **Sub-tugas / checklist** dengan progress bar di kartu tugas, plus checkbox
  aksi cepat "Tandai Selesai" langsung dari dashboard
- **Tampilan Kalender** deadline bulanan (switch Daftar / Kalender, navigasi
  bulan, tombol Hari Ini); klik tugas membuka halaman edit
- **Mata kuliah terstruktur** (pilih yang ada atau tambah baru + warna badge),
  **Link Pengumpulan**, serta pencarian judul dan filter mata kuliah / jenis
  tugas / status di dashboard
- **Halaman Statistik** (`/statistics`): on-time rate, distribusi tugas per
  mata kuliah, ringkasan mingguan/bulanan, dan tren 8 minggu

## Setup

### 1. Supabase

1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** dan jalankan isi
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
   (atau `supabase db reset` bila memakai Supabase CLI lokal).
3. Jalankan isi [`supabase/seed.sql`](supabase/seed.sql) untuk akun demo:

   - Email: `mahasiswa@example.com`
   - Password: `Password123!`

4. Jalankan isi
   [`supabase/migrations/0002_features.sql`](supabase/migrations/0002_features.sql)
   untuk menambahkan tabel `courses`, `subtasks`, kolom `course_id` &
   `submission_url` pada `tasks`, RLS policy, dan backfill mata kuliah dari
   data tugas lama. Bila memakai `supabase db reset`, file migrasi di folder
   `supabase/migrations/` berjalan otomatis berurutan.

5. Ambil **Project URL** dan **anon key** dari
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

### 4. Deploy ke Vercel

File `.env` / `.env.local` tidak ikut ter-push ke GitHub (sudah di-ignore).
Karena itu variabel Supabase wajib ditambahkan manual di Vercel:

1. Buka **Vercel Dashboard → project → Settings → Environment Variables**.
2. Tambahkan untuk lingkungan **Production**, **Preview**, dan **Development**:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key dari Supabase>
   ```

   Gunakan **Project URL** dan **anon / publishable key** dari Supabase
   (*Project Settings → API*). Jangan memakai `service_role` key.

3. Buka **Deployments → deployment terbaru → Redeploy**. Perubahan
   environment variable baru berlaku setelah deploy ulang.
4. Pastikan kedua file migrasi
   [`0001_init.sql`](supabase/migrations/0001_init.sql) dan
   [`0002_features.sql`](supabase/migrations/0002_features.sql) sudah dijalankan
   di Supabase SQL Editor.
5. Untuk fitur daftar akun dengan konfirmasi email, atur
   **Supabase → Authentication → URL Configuration**:
   - **Site URL**: `https://<domain-vercel-anda>`
   - **Redirect URLs**: `https://<domain-vercel-anda>/**`

Jika environment variable belum terbaca saat aplikasi dibuka, KalaTugas tidak
lagi menampilkan error 500, melainkan mengarahkan ke `/setup` yang berisi
panduan perbaikan dan status variabel yang terbaca di server.

## Struktur

```
app/
  (auth)/login/            # halaman login
  (auth)/register/         # halaman daftar akun baru
  (app)/dashboard/         # daftar/kalender tugas + ringkasan + filter
  (app)/statistics/        # statistik produktivitas
  (app)/tasks/             # new, [id], [id]/edit + server actions
  setup/                   # panduan konfigurasi bila env Supabase belum terbaca
components/                # TaskCard, TaskForm, TaskCalendar, dll.
lib/                       # deadline, format WIB, validasi zod, supabase client
supabase/                  # migrations (0001_init, 0002_features) + seed.sql
proxy.ts                   # proteksi rute (pengganti middleware.ts di Next 16)
```
