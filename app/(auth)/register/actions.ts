'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseEnv } from '@/lib/supabase/config'

export type RegisterState =
  | { error: string; message?: undefined }
  | { message: string; error?: undefined }
  | null

/**
 * Buat akun baru (Supabase Auth).
 * - Bila konfirmasi email aktif di Supabase → tampilkan pesan untuk cek email.
 * - Bila konfirmasi email nonaktif → langsung sesi dan masuk ke dashboard.
 * Trigger `on_auth_user_created` membuat baris profiles otomatis.
 */
export async function signUp(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const fullName = String(formData.get('full_name') ?? '').trim()
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm_password') ?? '')

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.' }
  }
  if (password.length < 6) {
    return { error: 'Password minimal 6 karakter.' }
  }
  if (password !== confirm) {
    return { error: 'Konfirmasi password tidak sama.' }
  }

  if (!getSupabaseEnv()) {
    return {
      error:
        'Server belum terhubung ke Supabase. Buka /setup untuk melihat panduan konfigurasi.',
    }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName || null },
    },
  })

  if (error) {
    const code = (error as { code?: string }).code ?? ''
    const msg = error.message ?? ''

    // Domain contoh / test diblokir validasi email Supabase.
    if (code === 'email_address_invalid' || /is invalid/i.test(msg)) {
      return {
        error:
          'Email tidak valid — domain contoh seperti example.com/test.com diblokir Supabase. Gunakan email aktif Anda (Gmail, Yahoo, dll).',
      }
    }
    if (code === 'over_email_send_rate_limit' || /rate limit/i.test(msg)) {
      return {
        error:
          'Terlalu banyak permintaan pendaftaran. Tunggu beberapa menit (maksimal 1 jam) lalu coba lagi.',
      }
    }
    if (code === 'user_already_exists' || /already registered/i.test(msg)) {
      return { error: 'Email sudah terdaftar. Silakan masuk.' }
    }
    return { error: `Gagal mendaftar: ${msg}` }
  }

  // Tidak ada sesi → project memakai konfirmasi email.
  if (!data.session) {
    return {
      message:
        'Pendaftaran berhasil! Cek email Anda untuk mengonfirmasi akun, lalu masuk.',
    }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
