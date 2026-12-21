'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/dashboard', label: 'Papan Tugas' },
  { href: '/statistics', label: 'Statistik' },
]

export function AppNav() {
  const pathname = usePathname()

  return (
    <nav className="flex flex-wrap items-center gap-1" aria-label="Navigasi utama">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-12 items-center rounded-2xl border px-4 py-2.5 font-body text-base font-bold tracking-wide transition-colors duration-200 ${
              active
                ? 'border-primary-border bg-primary-soft text-primary-text'
                : 'border-transparent text-muted hover:bg-surface-muted hover:text-foreground'
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
