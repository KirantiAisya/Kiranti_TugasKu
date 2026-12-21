'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  addSubtaskAction,
  deleteSubtaskAction,
  toggleSubtaskAction,
} from '@/app/(app)/tasks/actions'
import type { Subtask } from '@/lib/types'
import { inputClass, btnPrimary, btnDanger } from '@/lib/ui'
import { TrashIcon } from '@/components/Icons'

/** Kelola checklist sub-tugas: tambah, centang, hapus. */
export function SubtaskManager({
  taskId,
  subtasks,
}: {
  taskId: string
  subtasks: Subtask[]
}) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const total = subtasks.length
  const done = subtasks.filter((s) => s.is_completed).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  const run = (
    action: () => Promise<{ error: string } | null>,
    onSuccess?: () => void
  ) => {
    setError(null)
    startTransition(async () => {
      const res = await action()
      if (res?.error) {
        setError(res.error)
        return
      }
      onSuccess?.()
      router.refresh()
    })
  }

  const handleAdd = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Judul sub-tugas wajib diisi.')
      return
    }
    run(
      () => addSubtaskAction(taskId, trimmed),
      () => setTitle('')
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-xl font-bold text-foreground">
          Rincian Tugas / Checklist
        </h2>
        {total > 0 ? (
          <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-primary-text">
            {done}/{total} selesai · {percent}%
          </span>
        ) : null}
      </div>

      {total > 0 ? (
        <div
          role="progressbar"
          aria-label="Progres sub-tugas"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="kt-progress"
        >
          <div className="kt-progress-bar" style={{ width: `${percent}%` }} />
        </div>
      ) : null}

      {total === 0 ? (
        <p className="font-body text-base text-muted">
          Belum ada sub-tugas. Pecah tugas besar menjadi langkah-langkah kecil.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {subtasks.map((subtask) => (
            <li
              key={subtask.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-muted px-4 py-3 transition-colors duration-200 hover:border-primary/50"
            >
              <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="kt-checkbox"
                  checked={subtask.is_completed}
                  disabled={pending}
                  onChange={(e) =>
                    run(() =>
                      toggleSubtaskAction(subtask.id, e.target.checked)
                    )
                  }
                />
                <span
                  className={`break-words font-body text-base ${
                    subtask.is_completed
                      ? 'text-muted line-through'
                      : 'text-foreground'
                  }`}
                >
                  {subtask.title}
                </span>
              </label>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => deleteSubtaskAction(subtask.id))}
                className={`${btnDanger} kt-btn-sm shrink-0`}
                aria-label={`Hapus sub-tugas ${subtask.title}`}
              >
                <TrashIcon className="h-4 w-4" />
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Tambah sub-tugas baru…"
          className={inputClass}
          aria-label="Judul sub-tugas baru"
        />
        <button
          type="submit"
          disabled={pending}
          className={`${btnPrimary} shrink-0`}
        >
          {pending ? 'Menyimpan…' : '+ Tambah'}
        </button>
      </form>

      {error ? (
        <p role="alert" className="kt-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
