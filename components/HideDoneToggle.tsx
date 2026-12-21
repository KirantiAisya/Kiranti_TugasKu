'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

/**
 * Toggle "Sembunyikan tugas selesai" (FR-05).
 * Status disimpan di URL (?hide_done=1) agar bertahan saat refresh.
 */
export function HideDoneToggle({ hideDone }: { hideDone: boolean }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const toggle = () => {
    const params = new URLSearchParams(searchParams.toString())
    if (hideDone) {
      params.delete('hide_done')
    } else {
      params.set('hide_done', '1')
    }
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={hideDone}
      onClick={toggle}
      className="inline-flex min-h-12 items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4 py-2.5 font-body text-base font-bold text-muted transition-colors duration-200 hover:border-primary hover:text-foreground active:scale-[0.97]"
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
          hideDone ? 'bg-primary-solid' : 'bg-border-strong'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full shadow-sm transition-transform duration-200 ${
            hideDone
              ? 'translate-x-6 bg-primary-foreground'
              : 'translate-x-1 bg-white'
          }`}
        />
      </span>
      Sembunyikan tugas selesai
    </button>
  )
}
