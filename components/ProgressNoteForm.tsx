'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateProgressNoteAction } from '@/app/(app)/tasks/actions'
import { inputClass, labelClass, btnPrimary } from '@/lib/ui'
import { CheckIcon } from '@/components/Icons'

/** Edit catatan progres — hanya saat tugas berstatus dikerjakan (FR-06). */
export function ProgressNoteForm({
  id,
  initialNote,
}: {
  id: string
  initialNote: string | null
}) {
  const router = useRouter()
  const [note, setNote] = useState(initialNote ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [pending, startTransition] = useTransition()

  const save = () => {
    setError(null)
    setSaved(false)
    startTransition(async () => {
      const res = await updateProgressNoteAction(id, note)
      if (res?.error) {
        setError(res.error)
        return
      }
      setSaved(true)
      router.refresh()
    })
  }

  return (
    <div className="space-y-3">
      <label htmlFor="progress_note" className={labelClass}>
        Catatan Perjalanan (Progres)
      </label>
      <textarea
        id="progress_note"
        rows={4}
        maxLength={5000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Tulis progres pengerjaan tugas…"
        className={inputClass}
      />
      {error ? (
        <p role="alert" className="kt-error">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={save}
          className={`${btnPrimary} kt-btn-sm`}
        >
          {pending ? 'Menyimpan…' : 'Simpan Catatan'}
        </button>
        {saved && !pending ? (
          <span className="inline-flex items-center gap-1.5 font-body text-base font-bold text-success">
            <CheckIcon className="h-4 w-4" />
            Tersimpan.
          </span>
        ) : null}
      </div>
    </div>
  )
}
