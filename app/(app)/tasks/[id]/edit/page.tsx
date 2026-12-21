import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TaskForm } from '@/components/TaskForm'
import { SubtaskManager } from '@/components/SubtaskManager'
import type { Course, Subtask, Task } from '@/lib/types'

export const metadata = { title: 'Ubah Tugas' }

export const dynamic = 'force-dynamic'

export default async function EditTaskPage({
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

  const [{ data: coursesData }, { data: subtasksData }] = await Promise.all([
    supabase.from('courses').select('*').order('name', { ascending: true }),
    supabase
      .from('subtasks')
      .select('*')
      .eq('task_id', id)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true }),
  ])

  const task = data as Task
  const courses = (coursesData ?? []) as Course[]
  const subtasks = (subtasksData ?? []) as Subtask[]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="kt-eyebrow">Edit Tugas</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Ubah Tugas
        </h1>
        <p className="mt-2 font-body text-base text-muted">{task.title}</p>
      </div>
      <TaskForm initial={task} courses={courses} />
      <section className="kt-card">
        <SubtaskManager taskId={task.id} subtasks={subtasks} />
      </section>
    </div>
  )
}
