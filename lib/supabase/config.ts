/**
 * Membaca konfigurasi Supabase dari environment variable.
 * Dipakai bersama oleh middleware, server client, browser client, dan halaman /setup
 * agar perilaku saat konfigurasi belum lengkap selalu konsisten.
 */
export type SupabaseEnv = {
  url: string
  anonKey: string
}

export type SupabaseAdminEnv = {
  url: string
  serviceRoleKey: string
}

export type SupabaseSetupStatus = {
  hasUrl: boolean
  hasAnonKey: boolean
  hasServiceRoleKey: boolean
  urlValid: boolean
  ready: boolean
}

function readEnv(value: string | undefined) {
  const trimmed = (value ?? '').trim()
  // Toleransi bila nilai di Vercel tidak sengaja disalin dengan tanda kutip.
  return trimmed.replace(/^['"]|['"]$/g, '').trim()
}

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function normalizeUrl(value: string) {
  return value.replace(/\/+$/, '')
}

/** Mengembalikan konfigurasi yang siap dipakai, atau null bila belum lengkap/tidak valid. */
export function getSupabaseEnv(): SupabaseEnv | null {
  const rawUrl = readEnv(process.env.NEXT_PUBLIC_SUPABASE_URL)
  const anonKey = readEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  if (!rawUrl || !anonKey || !isValidHttpUrl(rawUrl)) return null

  return { url: normalizeUrl(rawUrl), anonKey }
}

/**
 * Konfigurasi server-only untuk Supabase Admin API.
 * Service role key TIDAK boleh dipakai di komponen client atau diekspos ke browser.
 */
export function getSupabaseAdminEnv(): SupabaseAdminEnv | null {
  const base = getSupabaseEnv()
  const serviceRoleKey = readEnv(process.env.SUPABASE_SERVICE_ROLE_KEY)

  if (!base || !serviceRoleKey) return null

  return { url: base.url, serviceRoleKey }
}

/** Status aman (tanpa membocorkan nilai) untuk halaman diagnostik /setup. */
export function getSupabaseSetupStatus(): SupabaseSetupStatus {
  const rawUrl = readEnv(process.env.NEXT_PUBLIC_SUPABASE_URL)
  const anonKey = readEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  const serviceRoleKey = readEnv(process.env.SUPABASE_SERVICE_ROLE_KEY)
  const urlValid = isValidHttpUrl(rawUrl)
  const hasUrl = Boolean(rawUrl)
  const hasAnonKey = Boolean(anonKey)
  const hasServiceRoleKey = Boolean(serviceRoleKey)

  return {
    hasUrl,
    hasAnonKey,
    hasServiceRoleKey,
    urlValid,
    ready: hasUrl && hasAnonKey && urlValid,
  }
}
