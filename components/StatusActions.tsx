'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { setTaskStatusAction } from '@/app/(app)/tasks/actions'
import { btnGhost } from '@/lib/ui'
import type { TaskStatus } from '@/lib/types'

const btnDone =
  'inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60'

/**
 * Aksi perubahan status (FR-06):
 * belum_dikerjakan → dikerjakan → selesai.
 */
export function StatusActions({
  id,
  status,
}: {
  id: string
  status: TaskStatus
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const setStatus = (next: TaskStatus) => {
    startTransition(async () => {
      const res = await setTaskStatusAction(id, next)
      if (res?.error) window.alert(res.error)
      else router.refresh()
    })
  }

  if (status === 'selesai') return null

  return (
    <>
      {status === 'belum_dikerjakan' ? (
        <button
          type="button"
          disabled={pending}
          className={btnGhost}
          onClick={() => setStatus('dikerjakan')}
        >
          {pending ? 'Memproses…' : 'Tandai Dikerjakan'}
        </button>
      ) : null}

      <button
        type="button"
        disabled={pending}
        className={btnDone}
        onClick={() => setStatus('selesai')}
      >
        {pending ? 'Memproses…' : 'Tandai Selesai'}
      </button>
    </>
  )
}
