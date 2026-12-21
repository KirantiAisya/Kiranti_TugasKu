'use client'

import { useEffect, useState } from 'react'
import { MOTIVATION_QUOTES } from '@/lib/motivation'
import { SparklesIcon } from '@/components/Icons'

const STORAGE_KEY = 'kalatugas-motivation-index'

/**
 * Kalimat motivasi singkat yang berganti setiap halaman dimuat ulang atau
 * pengguna kembali masuk ke Papan Tugas.
 *
 * Render pertama memakai indeks 0 di server dan klien agar tidak terjadi
 * hydration mismatch; indeks acak dipilih di useEffect setelah mount.
 */
export function MotivationQuote() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const total = MOTIVATION_QUOTES.length
    let next = Math.floor(Math.random() * total)

    try {
      const previous = Number(sessionStorage.getItem(STORAGE_KEY))
      if (
        Number.isInteger(previous) &&
        previous >= 0 &&
        previous < total &&
        next === previous
      ) {
        // Hindari kalimat yang sama saat halaman dimuat ulang berturut-turut.
        next = (previous + 1 + Math.floor(Math.random() * (total - 1))) % total
      }
      sessionStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // sessionStorage bisa diblokir (mode privat) — kalimat tetap berganti.
    }

    setIndex(next)
  }, [])

  return (
    <p
      className="mt-2 flex max-w-2xl items-start gap-2 font-body text-base leading-relaxed text-slate-600 dark:text-slate-300"
      aria-live="polite"
    >
      <SparklesIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary-text" />
      <span>{MOTIVATION_QUOTES[index]}</span>
    </p>
  )
}
