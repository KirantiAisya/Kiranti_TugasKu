import { TaskForm } from '@/components/TaskForm'

export const metadata = { title: 'Tambah Tugas' }

export const dynamic = 'force-dynamic'

export default function NewTaskPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tambah Tugas</h1>
        <p className="mt-1 text-sm text-slate-500">
          Isi detail tugas kuliah beserta deadline-nya.
        </p>
      </div>
      <TaskForm />
    </div>
  )
}
