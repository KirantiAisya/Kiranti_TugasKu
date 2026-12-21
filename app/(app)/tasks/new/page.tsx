import { TaskForm } from '@/components/TaskForm'
import { createClient } from '@/lib/supabase/server'
import type { Course } from '@/lib/types'

export const metadata = { title: 'Tambah Tugas' }

export const dynamic = 'force-dynamic'

export default async function NewTaskPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('courses')
    .select('*')
    .order('name', { ascending: true })

  const courses = (data ?? []) as Course[]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="kt-eyebrow">Tugas Baru</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Tambah Tugas
        </h1>
        <p className="mt-2 font-body text-base text-muted">
          Isi detail tugas kuliah beserta tenggatnya.
        </p>
      </div>
      <TaskForm courses={courses} />
    </div>
  )
}
