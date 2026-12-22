import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseEnv } from '@/lib/supabase/config'

export function createClient() {
  const env = getSupabaseEnv()

  if (!env) {
    throw new Error(
      'Konfigurasi Supabase belum lengkap. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di Environment Variables Vercel, lalu redeploy. Panduan ada di /setup.'
    )
  }

  return createBrowserClient(env.url, env.anonKey)
}
