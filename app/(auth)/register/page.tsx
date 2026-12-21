'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signUp, type RegisterState } from './actions'
import { btnPrimary, inputClass, labelClass } from '@/lib/ui'

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    signUp,
    null
  )

  return (
    <div className="kt-card p-6 sm:p-8">
      <p className="kt-eyebrow">Buat Akun</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-foreground">
        Buat Akun Baru
      </h1>
      <p className="mt-2 font-body text-base text-muted">
        Daftar dulu, lalu login untuk mulai mencatat tugas kuliahmu.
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
  )
}
