'use client'

import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'
import { ThemeToggle } from '@/components/ThemeToggle'
import {
  CheckIcon,
  ClipboardListIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  FlameIcon,
  LockIcon,
  MailIcon,
  SparklesIcon,
} from '@/components/Icons'
import { signIn, type LoginState } from './actions'
import { btnPrimary, inputClass, labelClass } from '@/lib/ui'

const WIB_TIME_ZONE = 'Asia/Jakarta'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: WIB_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'short',
})

const timeFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: WIB_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const hourFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: WIB_TIME_ZONE,
  hour: '2-digit',
  hourCycle: 'h23',
})

function formatWibDate(date: Date) {
  const parts = dateFormatter.formatToParts(date)
  const weekday = parts.find((part) => part.type === 'weekday')?.value ?? ''
  const day = parts.find((part) => part.type === 'day')?.value ?? ''
  const month = parts.find((part) => part.type === 'month')?.value ?? ''

  return `${weekday}, ${day} ${month}`.trim()
}

function formatWibTime(date: Date) {
  const parts = timeFormatter.formatToParts(date)
  const hour = parts.find((part) => part.type === 'hour')?.value ?? '00'
  const minute = parts.find((part) => part.type === 'minute')?.value ?? '00'

  return `${hour}:${minute}`
}

function greetingFor(date: Date) {
  const hour = Number(hourFormatter.format(date))

  if (hour >= 4 && hour < 11) return 'Selamat Pagi'
  if (hour >= 11 && hour < 15) return 'Selamat Siang'
  if (hour >= 15 && hour < 18) return 'Selamat Sore'
  return 'Selamat Malam'
}

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    signIn,
    null
  )
  const [now, setNow] = useState<Date | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showResetHelp, setShowResetHelp] = useState(false)

  // Dibaca setelah mount agar jam, tanggal, dan sapaan tidak memicu hydration mismatch.
  useEffect(() => {
    const updateClock = () => setNow(new Date())

    updateClock()
    const intervalId = window.setInterval(updateClock, 1000)

    return () => window.clearInterval(intervalId)
  }, [])

  const timeLabel = now
    ? `${formatWibDate(now)} • ${formatWibTime(now)} WIB`
    : 'Memuat waktu…'
  const greeting = now ? greetingFor(now) : 'Selamat datang'

  return (
    <main className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-2">
      {/* Panel kiri — visual & branding (desktop) */}
      <aside className="kt-login-visual hidden min-h-screen flex-col p-8 lg:flex xl:p-10">
        <div className="relative z-10 flex flex-1 flex-col">
          {/* Baris atas: logo + jam real-time */}
          <header className="flex items-center justify-between gap-3 xl:gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/50 bg-white/90 font-heading text-xl font-extrabold text-[#1D4ED8] shadow-lg shadow-blue-950/20 backdrop-blur-sm">
                K
              </span>
              <span className="font-heading text-xl font-bold tracking-tight text-white xl:text-2xl">
                KalaTugas
              </span>
            </div>

            <div className="flex min-h-11 min-w-[15rem] items-center justify-center rounded-full border border-white/20 bg-slate-950/30 px-4 py-2 text-white shadow-sm shadow-blue-950/10 backdrop-blur-sm">
              <time
                dateTime={now ? now.toISOString() : undefined}
                className="whitespace-nowrap font-mono text-sm font-medium tabular-nums text-white"
                aria-label={
                  now ? `Waktu saat ini ${timeLabel}` : 'Memuat waktu saat ini'
                }
              >
                {timeLabel}
              </time>
            </div>
          </header>

          {/* Bagian tengah: ilustrasi & kartu pratinjau melayang */}
          <div className="flex flex-1 items-center justify-center py-8">
            <div className="relative h-[27rem] w-full max-w-[32rem]">
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-2xl"
                aria-hidden="true"
              />

              <div
                className="absolute left-1/2 top-1/2 z-10 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2rem] border border-white/25 bg-white/10 shadow-2xl shadow-blue-950/30 backdrop-blur-md"
                aria-hidden="true"
              >
                <ClipboardListIcon className="h-14 w-14 text-white" />
                <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#2563EB] bg-[#22C55E] text-[#052E16] shadow-lg">
                  <CheckIcon className="h-5 w-5" />
                </span>
              </div>

              {/* Kartu kiri: tugas terdekat */}
              <div className="kt-float absolute left-0 top-0 z-20 w-60 xl:w-64">
                <div className="-rotate-2 rounded-[20px] border border-white/70 bg-white p-4 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.65)] transition-[box-shadow,border-color] duration-200 hover:border-white hover:shadow-[0_28px_70px_-20px_rgba(15,23,42,0.75)]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1D4ED8]">
                      <ClipboardListIcon className="h-4 w-4" />
                    </span>
                    <p className="font-heading text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                      Tugas Kuliah Terdekat
                    </p>
                  </div>

                  <p className="mt-2.5 font-heading text-base font-bold leading-snug text-slate-900">
                    Makalah Sistem Informasi
                  </p>

                  <div className="mt-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-1 font-body text-xs font-bold text-[#166534]">
                      <CheckIcon className="h-3.5 w-3.5" />
                      Selesai
                    </span>
                  </div>

                  <p className="mt-3 flex items-center gap-1.5 font-mono text-xs font-medium text-slate-600">
                    <ClockIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Tenggat: Besok, 12:00</span>
                  </p>
                </div>
              </div>

              {/* Kartu kanan: streak & progres */}
              <div className="kt-float kt-float-delayed absolute bottom-0 right-0 z-20 w-60 xl:w-64">
                <div className="rotate-2 rounded-[20px] border border-white/70 bg-white p-4 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.65)] transition-[box-shadow,border-color] duration-200 hover:border-white hover:shadow-[0_28px_70px_-20px_rgba(15,23,42,0.75)]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[#FBBF24]">
                      <FlameIcon className="h-4 w-4" />
                    </span>
                    <p className="font-heading text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                      Streak &amp; Progres
                    </p>
                  </div>

                  <p className="mt-3 font-heading text-base font-bold text-slate-900">
                    Streak{' '}
                    <span className="font-mono text-xl font-bold text-[#B45309]">
                      7
                    </span>{' '}
                    Hari
                  </p>

                  <p className="mt-1 font-body text-sm text-slate-600">
                    Tugas Aktif:{' '}
                    <span className="font-mono text-base font-bold text-slate-900">
                      4
                    </span>
                  </p>

                  <p className="mt-4 font-mono text-sm font-bold text-slate-800">
                    85% Selesai
                  </p>
                  <div
                    className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#DBEAFE]"
                    role="progressbar"
                    aria-label="Progres tugas selesai"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={85}
                  >
                    <div className="h-full w-[85%] rounded-full bg-[#22C55E]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bagian bawah: motivasi */}
          <footer className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-slate-950/25 text-[#FCD34D] backdrop-blur-sm">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <p className="max-w-md font-heading text-lg font-bold leading-snug text-white xl:text-xl">
              “Satu tugas dicentang hari ini, satu beban berkurang besok.”
            </p>
          </footer>
        </div>
      </aside>

      {/* Panel kanan — form login */}
      <section
        className="relative flex min-h-screen flex-col bg-background lg:border-l lg:border-border"
        aria-labelledby="login-heading"
      >
        <div className="absolute right-4 top-4 z-30 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-8 pt-20 sm:px-8 lg:px-10 xl:px-16">
          <div className="w-full max-w-md">
            {/* Identitas / header form */}
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-solid font-heading text-2xl font-extrabold text-primary-foreground shadow-md shadow-primary/20">
                K
              </div>
              <div>
                <p className="font-heading text-2xl font-bold tracking-tight text-foreground">
                  Kala<span className="text-primary-text">Tugas</span>
                </p>
                <p className="mt-0.5 font-body text-base leading-snug text-muted">
                  Papan tugas &amp; catatan tenggat tugas kuliah
                </p>
              </div>
            </div>

            <div className="mt-8">
              <p className="kt-eyebrow">{greeting}, Pejuang Tugas!</p>
              <h1
                id="login-heading"
                className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Masuk ke KalaTugas
              </h1>
              <p className="mt-2 font-body text-base text-muted">
                Catat dan taklukkan tenggat tugas kuliahmu.
              </p>
            </div>

            <form action={formAction} className="mt-7 space-y-5">
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email Mahasiswa
                </label>
                <div className="group relative">
                  <MailIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary-text" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    placeholder="mahasiswa@example.com"
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <div className="group relative">
                  <LockIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary-text" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    className={`${inputClass} pl-12 pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
                    }
                    aria-pressed={showPassword}
                    title={
                      showPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
                    }
                    className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted transition-colors hover:bg-primary-soft hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong active:scale-[0.97]"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <label className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 font-body text-base text-muted">
                  <input
                    id="remember"
                    name="remember"
                    type="checkbox"
                    className="kt-checkbox"
                  />
                  Ingat saya
                </label>

                <button
                  type="button"
                  onClick={() => setShowResetHelp((open) => !open)}
                  aria-expanded={showResetHelp}
                  aria-controls="reset-password-help"
                  className="kt-link min-h-12 cursor-pointer rounded-sm border-0 bg-transparent px-0.5 py-2 font-body text-base font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-strong"
                >
                  Lupa password?
                </button>
              </div>

              {showResetHelp ? (
                <p
                  id="reset-password-help"
                  role="status"
                  className="kt-help -mt-2 rounded-xl border border-border bg-surface px-4 py-3 text-base text-muted"
                >
                  Fitur reset password belum tersedia di halaman ini. Hubungi
                  admin kampus atau pengelola akun KalaTugas untuk bantuan
                  mengatur ulang password.
                </p>
              ) : null}

              {state?.error ? (
                <p
                  role="alert"
                  className="kt-alert-danger px-4 py-3 font-body text-base font-bold"
                >
                  {state.error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={pending}
                aria-busy={pending}
                className={`${btnPrimary} w-full rounded-2xl active:scale-[0.98]`}
              >
                {pending ? 'Memproses…' : 'Masuk Sekarang →'}
              </button>
            </form>

            <p className="mt-5 text-center font-body text-base text-muted">
              Belum punya akun?{' '}
              <Link href="/register" className="kt-link font-bold">
                Daftar gratis
              </Link>
            </p>
          </div>
        </div>

        <footer className="px-4 pb-6 text-center font-body text-base text-muted">
          KalaTugas — Taklukkan setiap tenggat.
        </footer>
      </section>
    </main>
  )
}
