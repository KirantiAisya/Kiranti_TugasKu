import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseEnv } from '@/lib/supabase/config'

/**
 * Menyegarkan sesi Supabase di setiap request dan melindungi rute.
 * Dipanggil dari proxy.ts (pengganti middleware.ts di Next.js 16).
 */
export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const env = getSupabaseEnv()

  if (!env) {
    // Tanpa konfigurasi Supabase, halaman login/dashboard tidak bisa berjalan.
    // Arahkan ke halaman panduan alih-alih membiarkan Server Component melempar 500.
    if (pathname === '/setup') {
      return NextResponse.next({ request })
    }

    const setupUrl = request.nextUrl.clone()
    setupUrl.pathname = '/setup'
    setupUrl.search = ''
    return NextResponse.redirect(setupUrl)
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set({ name, value })
          )
        } catch {
          // Diabaikan — cookie request tidak bisa diubah di sini.
        }
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  // Jangan letakkan kode lain sebelum getUser() — penting agar cookie
  // sesi benar-benar ikut terkirim pada response.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAuthRoute =
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/register' ||
    pathname.startsWith('/register/')
  // Rute publik: login, daftar, dan API.
  const isPublicRoute = isAuthRoute || pathname.startsWith('/api/')

  if (!user && !isPublicRoute) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = '/login'
    redirectUrl.search = ''
    return NextResponse.redirect(redirectUrl)
  }

  if (user && isAuthRoute) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = '/dashboard'
    redirectUrl.search = ''
    return NextResponse.redirect(redirectUrl)
  }

  return supabaseResponse
}
