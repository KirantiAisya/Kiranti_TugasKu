import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

/**
 * Catatan: di Next.js 16 konvensi `middleware.ts` sudah diganti `proxy.ts`.
 * Fungsi tetap sama — menyegarkan sesi Supabase dan melindungi rute.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    // Kecualikan asset statis dan API (endpoint cron memverifikasi sendiri)
    '/((?!api/|_next/static|_next/image|favicon.ico|robots.txt).*)',
  ],
}
