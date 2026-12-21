'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { setTaskStatusAction } from '@/app/(app)/tasks/actions'

/**
 * Checkbox aksi cepat di TaskCard: selesaikan tugas / batalkan status selesai
 * tanpa membuka halaman edit.
 */
export function QuickCompleteButton({
  id,
  completed,
}: {
  id: string
  completed: boolean
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const toggle = () => {
    startTransition(async () => {
      const res = await setTaskStatusAction(
        id,
        completed ? 'belum_dikerjakan' : 'selesai'
      )
      if (res?.error) {
        window.alert(res.error)
        return
      }
      router.refresh()
    })
  }

  return (
    <label
      className={`kt-check-toggle ${
        pending ? 'cursor-wait opacity-50' : ''
      }`}
      data-checked={completed ? 'true' : 'false'}
      title={
        completed
          ? 'Klik untuk mengembalikan tugas ke status belum selesai'
          : 'Tandai tugas ini selesai'
      }
    >
      <input
        type="checkbox"
        className="kt-checkbox"
        checked={completed}
        disabled={pending}
        onChange={toggle}
      />
      <span>
        {pending ? 'Memproses…' : completed ? 'Selesai' : 'Selesaikan Tugas'}
      </span>
    </label>
  )
}
