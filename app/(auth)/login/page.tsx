'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signIn, type LoginState } from './actions'
import { btnPrimary, inputClass, labelClass } from '@/lib/ui'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    signIn,
    null
  )

  return (
    <div className="kt-card p-6 sm:p-8">
      <p className="kt-eyebrow">Selamat Datang</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-foreground">
        Masuk ke KalaTugas
      </h1>
      <p className="mt-2 font-body text-base text-muted">
        Catat dan taklukkan tenggat tugas kuliahmu.
      </p>

      <form action={formAction} className="mt-6 space-y-5">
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
            placeholder="mahasiswa@example.com"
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
            autoComplete="current-password"
            required
            placeholder="••••••••"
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

        <button
          type="submit"
          disabled={pending}
          className={`${btnPrimary} w-full`}
        >
          {pending ? 'Memproses…' : 'Masuk'}
        </button>
      </form>

      <p className="mt-5 text-center font-body text-base text-muted">
        Belum punya akun?{' '}
        <Link href="/register" className="kt-link font-bold">
          Daftar dulu
        </Link>
      </p>
    </div>
  )
}
