import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDeadlineStatus } from '@/lib/deadline'
import {
  categoryLabels,
  formatWIB,
  statusLabels,
} from '@/lib/format'
import type { Task } from '@/lib/types'
import { DeadlineBadge } from '@/components/DeadlineBadge'
import { LinkifiedText } from '@/components/LinkifiedText'
import { StatusActions } from '@/components/StatusActions'
import { DeleteTaskButton } from '@/components/DeleteTaskButton'
import { ProgressNoteForm } from '@/components/ProgressNoteForm'
import { btnGhost } from '@/lib/ui'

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
  const status = getDeadlineStatus(task.deadline_at, task.status)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{task.title}</h1>
            <DeadlineBadge status={status} />
          </div>
          <p className="mt-1 text-sm text-slate-600">{task.course_name}</p>
        </div>
        <Link href="/dashboard" className={btnGhost}>
          ← Kembali
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500">Kategori</dt>
            <dd className="mt-1 text-slate-900">{categoryLabels[task.category]}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Status</dt>
            <dd className="mt-1 text-slate-900">{statusLabels[task.status]}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Tanggal Diberikan</dt>
            <dd className="mt-1 text-slate-900">{formatWIB(task.given_at)}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Deadline</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              <time dateTime={task.deadline_at}>{formatWIB(task.deadline_at)}</time>
            </dd>
          </div>
          {task.started_at ? (
            <div>
              <dt className="font-medium text-slate-500">Dikerjakan Pada</dt>
              <dd className="mt-1 text-slate-900">{formatWIB(task.started_at)}</dd>
            </div>
          ) : null}
          {task.completed_at ? (
            <div>
              <dt className="font-medium text-slate-500">Selesai Pada</dt>
              <dd className="mt-1 text-slate-900">{formatWIB(task.completed_at)}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      {task.notes ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-medium text-slate-500">
            Catatan / Link Referensi
          </h2>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-800">
            <LinkifiedText text={task.notes} />
          </p>
        </section>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {task.status === 'dikerjakan' ? (
          <ProgressNoteForm id={task.id} initialNote={task.progress_note} />
        ) : task.progress_note ? (
          <div>
            <h2 className="text-sm font-medium text-slate-500">Catatan Progres</h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-800">
              {task.progress_note}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Catatan progres bisa diedit saat status tugas &quot;dikerjakan&quot;.
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Catatan progres bisa diisi saat status tugas &quot;dikerjakan&quot;.
          </p>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <StatusActions id={task.id} status={task.status} />
        <Link href={`/tasks/${task.id}/edit`} className={btnGhost}>
          Edit
        </Link>
        <DeleteTaskButton id={task.id} />
      </div>
    </div>
  )
}
