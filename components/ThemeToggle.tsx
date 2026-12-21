'use client'

import { MoonIcon, SunIcon } from '@/components/Icons'

const STORAGE_KEY = 'kalatugas-theme'

/**
 * Toggle Light/Dark Mode berbasis class pada <html>.
 * Ikon & label diatur lewat varian CSS `dark:` sehingga tidak ada
 * hydration mismatch antara server dan klien. Preferensi disimpan di localStorage.
 */
export function ThemeToggle() {
  const toggleTheme = () => {
    const root = document.documentElement
    const nextDark = !root.classList.contains('dark')
    root.classList.toggle('dark', nextDark)
    root.style.colorScheme = nextDark ? 'dark' : 'light'
    try {
      localStorage.setItem(STORAGE_KEY, nextDark ? 'dark' : 'light')
    } catch {
      // localStorage bisa diblokir (mode privat) — tema tetap berganti untuk sesi ini.
    }
    window.dispatchEvent(
      new CustomEvent('kalatugas-theme-change', {
        detail: nextDark ? 'dark' : 'light',
      })
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="kt-theme-toggle"
      aria-label="Ganti tema terang atau gelap"
      title="Ganti tema tampilan"
    >
      <MoonIcon className="h-5 w-5 text-primary-text dark:hidden" />
      <SunIcon className="hidden h-5 w-5 text-sun-text dark:block" />
      <span className="dark:hidden">Mode Gelap</span>
      <span className="hidden dark:inline">Mode Terang</span>
    </button>
  )
}
