import type { Subtask } from '@/lib/types'

/** Ringkasan progres sub-tugas (dipakai di TaskCard). */
export function SubtaskProgress({ subtasks }: { subtasks: Subtask[] }) {
  const total = subtasks.length
  if (total === 0) return null

  const done = subtasks.filter((s) => s.is_completed).length
  const percent = Math.round((done / total) * 100)

  return (
    <div className="mt-4 max-w-md">
      <div className="flex items-center justify-between gap-3 font-body text-base text-muted">
        <span>
          <span className="font-heading font-bold text-foreground">
            {done}/{total}
          </span>{' '}
          sub-tugas selesai
        </span>
        <span className="font-mono font-semibold tabular-nums text-primary-text">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Progres sub-tugas"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="kt-progress mt-2"
      >
        <div className="kt-progress-bar" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
