import { redirect } from 'next/navigation'
import { ThemeToggle } from '@/components/ThemeToggle'
import { AlertTriangleIcon, CheckCircleIcon, CircleIcon } from '@/components/Icons'
import { getSupabaseSetupStatus } from '@/lib/supabase/config'
import { btnPrimary, btnSecondary } from '@/lib/ui'

export const metadata = { title: 'Konfigurasi Server' }

// Baca environment variable saat request, jangan dibekukan saat build.
export const dynamic = 'force-dynamic'

export default function SetupPage() {
  const status = getSupabaseSetupStatus()

  // Kalau konfigurasi sudah lengkap, tidak ada yang perlu diperbaiki di sini.
  if (status.ready) redirect('/login')

  const checks = [
    {
      name: 'NEXT_PUBLIC_SUPABASE_URL',
      ok: status.hasUrl && status.urlValid,
      detail: !status.hasUrl
        ? 'Belum diisi.'
        : status.urlValid
          ? 'Terbaca dan format URL valid.'
          : 'Terbaca, tetapi formatnya tidak valid. Harus diawali https:// (Project URL Supabase).',
    },
    {
      name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      ok: status.hasAnonKey,
      detail: status.hasAnonKey
        ? 'Terbaca.'
        : 'Belum diisi. Gunakan anon / publishable key, bukan service role key.',
    },
  ]

  return (
    <div className="min-h-screen">
      <main className="mx-auto flex w-full max-w-3xl flex-col px-4 py-6 sm:px-6 lg:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary font-heading text-xl font-bold text-primary-foreground shadow-sm">
              K
            </span>
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">
              Kala<span className="text-primary-text">Tugas</span>
            </span>
          </div>
          <ThemeToggle />
        </header>

        <section className="kt-card kt-card-elevated mt-8 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun-bg text-sun-text">
              <AlertTriangleIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="kt-eyebrow">Konfigurasi Deployment</p>
              <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                Server KalaTugas belum terhubung ke Supabase
              </h1>
              <p className="mt-3 text-base text-muted sm:text-[17px]">
                Variabel lingkungan Supabase belum terbaca di deployment ini.
                Login dan dashboard tidak dapat berjalan tanpa koneksi tersebut.
                Data Anda tidak hilang — cukup lengkapi konfigurasi berikut lalu
                deploy ulang.
              </p>
            </div>
          </div>

          <div className="kt-subpanel mt-6 p-4 sm:p-5">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Status di server ini
            </h2>
            <ul className="mt-4 space-y-3">
              {checks.map((check) => (
                <li
                  key={check.name}
                  className="flex items-start gap-3 rounded-xl bg-surface-elevated px-3 py-3"
                >
                  {check.ok ? (
                    <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  ) : (
                    <CircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-danger-text" />
                  )}
                  <div className="min-w-0">
                    <code className="block break-all font-mono text-sm font-bold text-foreground">
                      {check.name}
                    </code>
                    <p
                      className={`mt-1 text-sm ${
                        check.ok ? 'text-success' : 'text-danger-text'
                      }`}
                    >
                      {check.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Cara memperbaiki di Vercel
            </h2>
            <ol className="mt-4 space-y-4 text-base text-muted sm:text-[17px]">
              <li className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-mono text-sm font-bold text-primary-text">
                  1
                </span>
                <div>
                  Buka Supabase Dashboard → <strong className="text-foreground">Project Settings → API</strong>,
                  lalu salin <strong className="text-foreground">Project URL</strong> dan{' '}
                  <strong className="text-foreground">anon / publishable key</strong>.
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-mono text-sm font-bold text-primary-text">
                  2
                </span>
                <div>
                  Buka Vercel Dashboard → project ini →{' '}
                  <strong className="text-foreground">Settings → Environment Variables</strong>.
                  Tambahkan kedua variabel di atas untuk{' '}
                  <strong className="text-foreground">Production</strong>,{' '}
                  <strong className="text-foreground">Preview</strong>, dan{' '}
                  <strong className="text-foreground">Development</strong>.
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-mono text-sm font-bold text-primary-text">
                  3
                </span>
                <div>
                  Buka tab <strong className="text-foreground">Deployments</strong>, pilih deployment
                  terbaru, lalu klik <strong className="text-foreground">Redeploy</strong>.
                  Perubahan Environment Variables tidak berlaku pada deployment lama.
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-mono text-sm font-bold text-primary-text">
                  4
                </span>
                <div>
                  Pastikan migrasi <code className="font-mono text-sm text-foreground">0001_init.sql</code>{' '}
                  dan <code className="font-mono text-sm text-foreground">0002_features.sql</code>{' '}
                  sudah dijalankan di Supabase SQL Editor agar tabel tugas, mata kuliah,
                  dan sub-tugas tersedia.
                </div>
              </li>
            </ol>
          </div>

          <div className="kt-subpanel-primary mt-6 p-4 text-sm text-muted">
            <strong className="text-foreground">Untuk pengembangan lokal:</strong> salin{' '}
            <code className="font-mono text-foreground">.env.example</code> menjadi{' '}
            <code className="font-mono text-foreground">.env.local</code>, isi kedua variabel
            yang sama, lalu jalankan ulang <code className="font-mono text-foreground">npm run dev</code>.
            Jangan pernah menaruh file <code className="font-mono text-foreground">.env</code>{' '}
            atau service role key di repository publik.
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/setup" className={btnPrimary}>
              Cek Ulang Konfigurasi
            </a>
            <a
              href="https://vercel.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className={btnSecondary}
            >
              Buka Vercel
            </a>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className={btnSecondary}
            >
              Buka Supabase
            </a>
          </div>
        </section>

        <p className="mt-6 text-center text-sm text-muted-soft">
          KalaTugas · Halaman ini hanya tampil selama konfigurasi server belum lengkap.
        </p>
      </main>
    </div>
  )
}
