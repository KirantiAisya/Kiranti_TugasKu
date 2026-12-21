import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDeadlineStatus } from '@/lib/deadline'
import { categoryLabels, formatWIB } from '@/lib/format'
import { courseBadgeStyle, getCourseColor } from '@/lib/course'
import type { Course, Subtask, Task } from '@/lib/types'
import { DeadlineBadge } from '@/components/DeadlineBadge'
import { TaskStatusBadge } from '@/components/TaskStatusBadge'
import { LinkifiedText } from '@/components/LinkifiedText'
import { StatusActions } from '@/components/StatusActions'
import { DeleteTaskButton } from '@/components/DeleteTaskButton'
import { ProgressNoteForm } from '@/components/ProgressNoteForm'
import { SubtaskManager } from '@/components/SubtaskManager'
import { btnGhost, categoryChipClass } from '@/lib/ui'

export const metadata = { title: 'Detail Tugas' }

export const dynamic = 'force-dynamic'

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) notFound()

  const task = data as Task

  const [{ data: subtasksData }, { data: courseData }] = await Promise.all([
    supabase
      .from('subtasks')
      .select('*')
      .eq('task_id', id)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true }),
    task.course_id
      ? supabase.from('courses').select('*').eq('id', task.course_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  const subtasks = (subtasksData ?? []) as Subtask[]
  const course = (courseData ?? null) as Course | null
  const courseColor = course?.color ?? getCourseColor(task.course_name)
  const status = getDeadlineStatus(task.deadline_at, task.status)
  const submissionUrl =
    task.submission_url && /^https?:\/\//i.test(task.submission_url)
      ? task.submission_url
      : null

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="kt-eyebrow">Lembar Tugas</p>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="break-words font-heading text-3xl font-bold text-foreground sm:text-4xl">
              {task.title}
            </h1>
            <DeadlineBadge status={status} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className="kt-chip kt-chip-course"
              style={courseBadgeStyle(courseColor)}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                style={{ backgroundColor: courseColor }}
              />
              {task.course_name}
            </span>
            <span className={categoryChipClass[task.category]}>
              {categoryLabels[task.category]}
            </span>
          </div>
        </div>
        <Link href="/dashboard" className={btnGhost}>
          ← Kembali
        </Link>
      </div>

      <section className="kt-card">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <div>
            <dt className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
              Jenis Tugas
            </dt>
            <dd className="mt-1.5">
              <span className={categoryChipClass[task.category]}>
                {categoryLabels[task.category]}
              </span>
            </dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
              Status
            </dt>
            <dd className="mt-1.5">
              <TaskStatusBadge status={task.status} />
            </dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
              Tanggal Diberikan
            </dt>
            <dd className="mt-1.5 font-mono text-base text-foreground">
              {formatWIB(task.given_at)}
            </dd>
          </div>
          <div>
            <dt className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
              Tenggat
            </dt>
            <dd className="mt-1.5 font-mono text-base font-semibold text-primary-text">
              <time dateTime={task.deadline_at}>{formatWIB(task.deadline_at)}</time>
            </dd>
          </div>
          {task.started_at ? (
            <div>
              <dt className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
                Dikerjakan Pada
              </dt>
              <dd className="mt-1.5 font-mono text-base text-foreground">
                {formatWIB(task.started_at)}
              </dd>
            </div>
          ) : null}
          {task.completed_at ? (
            <div>
              <dt className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
                Selesai Pada
              </dt>
              <dd className="mt-1.5 font-mono text-base font-semibold text-success">
                {formatWIB(task.completed_at)}
              </dd>
            </div>
          ) : null}
        </dl>

        {submissionUrl ? (
          <div className="mt-5 border-t border-border pt-4">
            <p className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
              Link Pengumpulan
            </p>
            <a
              href={submissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="kt-link mt-1.5 inline-flex max-w-full items-center gap-1 break-all font-body text-base font-bold"
            >
              {submissionUrl} ↗
            </a>
          </div>
        ) : null}
      </section>

      {task.notes ? (
        <section className="kt-card">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Catatan / Link Referensi
          </h2>
          <p className="mt-2 whitespace-pre-wrap break-words font-body text-base leading-relaxed text-foreground">
            <LinkifiedText text={task.notes} />
          </p>
        </section>
      ) : null}

      <section className="kt-card">
        <SubtaskManager taskId={task.id} subtasks={subtasks} />
      </section>

      <section className="kt-card">
        {task.status === 'dikerjakan' ? (
          <ProgressNoteForm id={task.id} initialNote={task.progress_note} />
        ) : task.progress_note ? (
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Catatan Perjalanan (Progres)
            </h2>
            <p className="mt-2 whitespace-pre-wrap break-words font-body text-base leading-relaxed text-foreground">
              {task.progress_note}
            </p>
            <p className="mt-3 font-body text-sm text-muted">
              Catatan progres bisa diedit saat status tugas &quot;dikerjakan&quot;.
            </p>
          </div>
        ) : (
          <p className="font-body text-base text-muted">
            Catatan progres bisa diisi saat status tugas &quot;dikerjakan&quot;.
          </p>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2.5">
        <StatusActions id={task.id} status={task.status} />
        <Link href={`/tasks/${task.id}/edit`} className={btnGhost}>
          Edit
        </Link>
        <DeleteTaskButton id={task.id} />
      </div>
    </div>
  )
}
