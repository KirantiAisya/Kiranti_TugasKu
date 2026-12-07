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
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${
          hideDone ? 'bg-blue-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition ${
            hideDone ? 'translate-x-3.5' : 'translate-x-0.5'
          }`}
        />
      </span>
      Sembunyikan tugas selesai
    </button>
  )
}
