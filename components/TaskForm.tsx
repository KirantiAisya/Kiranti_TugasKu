'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  taskSchema,
  type TaskFormValues,
  type TaskPayload,
} from '@/lib/validation'
import { fromDatetimeLocal, toDatetimeLocal, categoryLabels } from '@/lib/format'
import type { Task } from '@/lib/types'
import {
  createTaskAction,
  updateTaskAction,
} from '@/app/(app)/tasks/actions'
import { inputClass, labelClass, btnPrimary, btnGhost } from '@/lib/ui'
import { SubmitButton } from '@/components/SubmitButton'

/**
 * Form tambah & edit tugas (FR-04).
 * Field utama: judul, mata kuliah, catatan/link, deadline.
 * Field skema dengan nilai bawaan (kategori, tanggal diberikan) juga bisa diedit.
 * Input memakai format lokal WIB, dikonversi ke UTC oleh server action.
 */
export function TaskForm({ initial }: { initial?: Task }) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: initial
      ? {
          title: initial.title,
          course_name: initial.course_name,
          category: initial.category,
          notes: initial.notes ?? '',
          given_at: toDatetimeLocal(initial.given_at),
          deadline_at: toDatetimeLocal(initial.deadline_at),
        }
      : {
          title: '',
          course_name: '',
          category: 'mandiri',
          notes: '',
          given_at: toDatetimeLocal(new Date().toISOString()),
          deadline_at: '',
        },
  })

  const onSubmit = (values: TaskFormValues) => {
    setServerError(null)
    startTransition(async () => {
      const payload: TaskPayload = values
      const res = initial
        ? await updateTaskAction({ ...payload, id: initial.id })
        : await createTaskAction(payload)

      if (res?.error) {
        setServerError(res.error)
        return
      }
      router.push('/dashboard')
      router.refresh()
    })
  }

  const fieldError = (name: keyof TaskFormValues) =>
    errors[name]?.message ? (
      <p className="mt-1 text-sm text-red-600">{errors[name]?.message}</p>
    ) : null

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <label htmlFor="title" className={labelClass}>
          Judul Tugas <span className="text-red-600">*</span>
        </label>
        <input
          id="title"
          type="text"
          maxLength={200}
          placeholder="Contoh: Makalah Pengantar Bisnis"
          className={inputClass}
          {...register('title')}
        />
        {fieldError('title')}
      </div>

      <div>
        <label htmlFor="course_name" className={labelClass}>
          Mata Kuliah <span className="text-red-600">*</span>
        </label>
        <input
          id="course_name"
          type="text"
          maxLength={150}
          placeholder="Contoh: Pengantar Bisnis"
          className={inputClass}
          {...register('course_name')}
        />
        {fieldError('course_name')}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={labelClass}>
            Kategori
          </label>
          <select id="category" className={inputClass} {...register('category')}>
            {(Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).map(
              (key) => (
                <option key={key} value={key}>
                  {categoryLabels[key]}
                </option>
              )
            )}
          </select>
          {fieldError('category')}
        </div>

        <div>
          <label htmlFor="given_at" className={labelClass}>
            Tanggal Diberikan
          </label>
          <input
            id="given_at"
            type="datetime-local"
            className={inputClass}
            {...register('given_at')}
          />
          {fieldError('given_at')}
        </div>
      </div>

      <div>
        <label htmlFor="deadline_at" className={labelClass}>
          Tanggal Deadline <span className="text-red-600">*</span>
        </label>
        <input
          id="deadline_at"
          type="datetime-local"
          className={inputClass}
          {...register('deadline_at')}
        />
        <p className="mt-1 text-xs text-slate-500">Waktu dalam WIB (Asia/Jakarta).</p>
        {fieldError('deadline_at')}
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Catatan / Link Referensi
        </label>
        <textarea
          id="notes"
          rows={4}
          maxLength={10000}
          placeholder="Tempel link referensi atau catatan singkat…"
          className={inputClass}
          {...register('notes')}
        />
        <p className="mt-1 text-xs text-slate-500">
          URL yang ditulis akan otomatis bisa diklik di halaman detail.
        </p>
        {fieldError('notes')}
      </div>

      {serverError ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton>{initial ? 'Simpan Perubahan' : 'Tambah Tugas'}</SubmitButton>
        <button
          type="button"
          disabled={pending}
          className={btnGhost}
          onClick={() => router.back()}
        >
          Batal
        </button>
      </div>
    </form>
  )
}
