'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { setTaskStatusAction } from '@/app/(app)/tasks/actions'
import { btnGhost, btnPrimary } from '@/lib/ui'
import type { TaskStatus } from '@/lib/types'
import { CheckIcon, PlayIcon } from '@/components/Icons'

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
          {pending ? 'Memproses…' : (
            <>
              <PlayIcon className="h-4 w-4" />
              Mulai Tugas
            </>
          )}
        </button>
      ) : null}

      <button
        type="button"
        disabled={pending}
        className={`${btnPrimary} kt-btn-sm`}
        onClick={() => setStatus('selesai')}
      >
        {pending ? 'Memproses…' : (
          <>
            <CheckIcon className="h-4 w-4" />
            Selesaikan Tugas
          </>
        )}
      </button>
    </>
  )
}
