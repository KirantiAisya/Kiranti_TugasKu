'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseEnv } from '@/lib/supabase/config'

export type LoginState = { error?: string } | null

/** Login email + password lewat Supabase Auth (FR-01). */
export async function signIn(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.' }
  }

  if (!getSupabaseEnv()) {
    return {
      error:
        'Server belum terhubung ke Supabase. Buka /setup untuk melihat panduan konfigurasi.',
    }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return {
      error:
        'Email atau password salah. Belum punya akun? Daftar dulu lewat tautan di bawah.',
    }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
