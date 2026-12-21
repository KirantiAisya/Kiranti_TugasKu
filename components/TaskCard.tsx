import Link from 'next/link'
import type { TaskWithRelations } from '@/lib/types'
import { getDeadlineStatus } from '@/lib/deadline'
import { categoryLabels, formatWIB } from '@/lib/format'
import { courseBadgeStyle, getCourseColor } from '@/lib/course'
import { DeadlineBadge } from '@/components/DeadlineBadge'
import { TaskStatusBadge } from '@/components/TaskStatusBadge'
import { DeleteTaskButton } from '@/components/DeleteTaskButton'
import { StatusActions } from '@/components/StatusActions'
import { SubtaskProgress } from '@/components/SubtaskProgress'
import { QuickCompleteButton } from '@/components/QuickCompleteButton'
import { btnGhost, btnSecondary, categoryChipClass } from '@/lib/ui'

/** Kartu satu tugas di papan tugas (FR-02, FR-03) dengan tema SkyLearn. */
export function TaskCard({ task }: { task: TaskWithRelations }) {
  const status = getDeadlineStatus(task.deadline_at, task.status)
  const courseColor = task.course?.color ?? getCourseColor(task.course_name)
  const submissionUrl =
    task.submission_url && /^https?:\/\//i.test(task.submission_url)
      ? task.submission_url
      : null

  return (
    <div
      className={`kt-card kt-card-hover ${
        task.status === 'dikerjakan' ? 'kt-card-active' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary"
            />
            <Link
              href={`/tasks/${task.id}`}
              className="break-words font-heading text-xl font-bold text-foreground transition-colors duration-200 hover:text-primary-text hover:underline"
            >
              {task.title}
            </Link>
            <DeadlineBadge status={status} />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className="kt-chip kt-chip-course"
              style={courseBadgeStyle(courseColor)}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                style={{ backgroundColor: courseColor }}
              />
              {task.course_name}
            </span>
            <span className={categoryChipClass[task.category]}>
              {categoryLabels[task.category]}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-body text-base text-muted">
            <span className="inline-flex flex-wrap items-center gap-1.5">
              <span>Tenggat:</span>
              <time
                dateTime={task.deadline_at}
                className="font-mono text-base font-semibold text-primary-text"
              >
                {formatWIB(task.deadline_at)}
              </time>
            </span>
            <span className="inline-flex flex-wrap items-center gap-1.5">
              <span>Status:</span>
              <TaskStatusBadge status={task.status} />
            </span>
          </div>

          {task.subtasks && task.subtasks.length > 0 ? (
            <SubtaskProgress subtasks={task.subtasks} />
          ) : null}
        </div>

        <QuickCompleteButton id={task.id} completed={task.status === 'selesai'} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
        <StatusActions id={task.id} status={task.status} />
        {submissionUrl ? (
          <a
            href={submissionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnSecondary} kt-btn-sm`}
          >
            Buka Pengumpulan ↗
          </a>
        ) : null}
        <Link href={`/tasks/${task.id}/edit`} className={btnGhost}>
          Edit
        </Link>
        <DeleteTaskButton id={task.id} />
      </div>
    </div>
  )
}
