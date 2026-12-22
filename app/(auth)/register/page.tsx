'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { signUp, type RegisterState } from './actions'
import { btnPrimary, inputClass, labelClass } from '@/lib/ui'

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    signUp,
    null
  )

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 pb-12 pt-24 sm:pt-20">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="mb-7 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary font-heading text-2xl font-bold text-primary-foreground shadow-md">
          K
        </div>
        <p className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Kala<span className="text-primary-text">Tugas</span>
        </p>
        <p className="mt-2 font-body text-base text-muted">
          Papan tugas &amp; catatan tenggat tugas kuliah
        </p>
      </div>

      <div className="w-full max-w-md">
        <div className="kt-card p-6 sm:p-8">
          <p className="kt-eyebrow">Buat Akun</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground">
            Buat Akun Baru
          </h1>
          <p className="mt-2 font-body text-base text-muted">
            Isi data berikut — akun langsung aktif tanpa perlu konfirmasi email.
          </p>

          <form action={formAction} className="mt-6 space-y-5">
            <div>
              <label htmlFor="full_name" className={labelClass}>
                Nama Lengkap{' '}
                <span className="font-normal text-muted">(opsional)</span>
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                autoComplete="name"
                maxLength={100}
                placeholder="Contoh: Budi Santoso"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nama@gmail.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="confirm_password" className={labelClass}>
                Ulangi Password
              </label>
              <input
                id="confirm_password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Ketik ulang password"
                className={inputClass}
              />
            </div>

            {state?.error ? (
              <p
                role="alert"
                className="kt-alert-danger px-4 py-3 font-body text-base font-bold"
              >
                {state.error}
              </p>
            ) : null}

            {state?.message ? (
              <p
                role="status"
                className="kt-alert-success px-4 py-3 font-body text-base font-bold"
              >
                {state.message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending}
              className={`${btnPrimary} w-full`}
            >
              {pending ? 'Memproses…' : 'Daftar'}
            </button>
          </form>

          <p className="mt-5 text-center font-body text-base text-muted">
            Sudah punya akun?{' '}
            <Link href="/login" className="kt-link font-bold">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>

      <footer className="mt-8 text-center font-body text-base text-muted">
        KalaTugas — Taklukkan setiap tenggat.
      </footer>
    </div>
  )
}
