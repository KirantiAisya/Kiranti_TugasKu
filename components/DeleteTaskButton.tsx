'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteTaskAction } from '@/app/(app)/tasks/actions'
import { btnDanger } from '@/lib/ui'

export function DeleteTaskButton({ id }: { id: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <button
      type="button"
      disabled={pending}
      className={btnDanger}
      onClick={() => {
        if (
          window.confirm(
            'Hapus tugas ini? Tindakan ini tidak bisa dibatalkan.'
          )
        ) {
          startTransition(async () => {
            const res = await deleteTaskAction(id)
            if (res?.error) {
              window.alert(res.error)
              return
            }
            // Kembali ke dashboard bila dihapus dari halaman detail.
            router.push('/dashboard')
            router.refresh()
          })
        }
      }}
    >
      {pending ? 'Menghapus…' : 'Hapus'}
    </button>
  )
}
