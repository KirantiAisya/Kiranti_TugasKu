import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/(app)/actions'
import { AppNav } from '@/components/AppNav'
import { ThemeToggle } from '@/components/ThemeToggle'
import { btnGhost } from '@/lib/ui'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single()

  const name = profile?.full_name || profile?.email || user.email

  return (
    <div className="flex min-h-screen flex-col">
      <header className="kt-header sticky top-0 z-40 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 sm:gap-6">
            <Link href="/dashboard" className="group flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary font-heading text-xl font-bold text-primary-foreground shadow-sm transition-transform duration-200 group-hover:scale-105">
                K
              </span>
              <span className="font-heading text-xl font-bold tracking-tight text-foreground">
                Kala<span className="text-primary-text">Tugas</span>
              </span>
            </Link>
            <AppNav />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="hidden max-w-[12rem] truncate font-body text-base text-muted md:inline">
              {name}
            </span>
            <ThemeToggle />
            <form action={signOut}>
              <button type="submit" className={btnGhost}>
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="kt-footer">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 font-body text-base text-muted sm:px-6">
          <span>
            <span className="font-heading font-bold text-primary-text">
              KalaTugas
            </span>{' '}
            — Papan tugas kuliah.
          </span>
          <span className="font-mono text-sm">Taklukkan setiap tenggat.</span>
        </div>
      </footer>
    </div>
  )
}
