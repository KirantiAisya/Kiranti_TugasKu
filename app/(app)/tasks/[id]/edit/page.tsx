import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TaskForm } from '@/components/TaskForm'
import type { Task } from '@/lib/types'

export const metadata = { title: 'Edit Tugas' }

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

  const task = data as Task

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Edit Tugas</h1>
        <p className="mt-1 text-sm text-slate-500">{task.title}</p>
      </div>
      <TaskForm initial={task} />
    </div>
  )
}
