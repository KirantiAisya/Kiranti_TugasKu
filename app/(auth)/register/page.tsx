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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Buat Akun Baru</h1>
      <p className="mt-1 text-sm text-slate-500">
        Daftar dulu, lalu login untuk mulai mencatat tugas.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label htmlFor="full_name" className={labelClass}>
            Nama Lengkap <span className="text-slate-400">(opsional)</span>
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
            className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
          >
            {state.error}
          </p>
        ) : null}

        {state?.message ? (
          <p
            role="status"
            className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700"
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

      <p className="mt-4 text-center text-sm text-slate-500">
        Sudah punya akun?{' '}
        <Link
          href="/login"
          className="font-medium text-blue-600 underline-offset-2 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  )
}
