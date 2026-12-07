import Link from 'next/link'
import type { TaskWithStatus } from '@/lib/types'
import { getDeadlineStatus } from '@/lib/deadline'
import { categoryLabels, formatWIB, statusLabels } from '@/lib/format'
import { DeadlineBadge } from '@/components/DeadlineBadge'
import { DeleteTaskButton } from '@/components/DeleteTaskButton'
import { StatusActions } from '@/components/StatusActions'
import { btnGhost } from '@/lib/ui'

/** Kartu satu tugas di dashboard (FR-02, FR-03). */
export function TaskCard({ task }: { task: TaskWithStatus }) {
  const status = getDeadlineStatus(task.deadline_at, task.status)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/tasks/${task.id}`}
              className="text-base font-semibold text-slate-900 hover:text-blue-700 hover:underline"
            >
              {task.title}
            </Link>
            <DeadlineBadge status={status} />
          </div>

          <p className="mt-1 text-sm text-slate-600">{task.course_name}</p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {categoryLabels[task.category]}
            </span>
            <span>
              Deadline:{' '}
              <time
                dateTime={task.deadline_at}
                className="font-medium text-slate-700"
              >
                {formatWIB(task.deadline_at)}
              </time>
            </span>
            <span>Status: {statusLabels[task.status]}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <StatusActions id={task.id} status={task.status} />
        <Link href={`/tasks/${task.id}/edit`} className={btnGhost}>
          Edit
        </Link>
        <DeleteTaskButton id={task.id} />
      </div>
    </div>
  )
}
