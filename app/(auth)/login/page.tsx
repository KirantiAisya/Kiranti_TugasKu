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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Masuk ke TugasKu</h1>
      <p className="mt-1 text-sm text-slate-500">
        Catat dan pantau deadline tugas kuliahmu.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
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
            className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
          >
            {state.error}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
          {pending ? 'Memproses…' : 'Masuk'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        Belum punya akun?{' '}
        <Link
          href="/register"
          className="font-medium text-blue-600 underline-offset-2 hover:underline"
        >
          Daftar dulu
        </Link>
      </p>
    </div>
  )
}
