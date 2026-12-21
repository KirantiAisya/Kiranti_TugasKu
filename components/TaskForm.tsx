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
import {
  COURSE_COLORS,
  COURSE_COLOR_OPTIONS,
  courseBadgeStyle,
  getCourseColor,
  normalizeCourseColor,
} from '@/lib/course'
import type { Course, Task } from '@/lib/types'
import {
  createTaskAction,
  updateTaskAction,
} from '@/app/(app)/tasks/actions'
import { inputClass, labelClass, btnPrimary, btnGhost } from '@/lib/ui'
import { SubmitButton } from '@/components/SubmitButton'

/**
 * Form tambah & edit tugas (FR-04).
 * Field utama: judul, mata kuliah (pilih/lama atau baru + warna), catatan/link,
 * link pengumpulan, deadline.
 * Input memakai format lokal WIB, dikonversi ke UTC oleh server action.
 */
export function TaskForm({
  initial,
  courses,
}: {
  initial?: Task
  courses: Course[]
}) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const initialCourse = initial?.course_id
    ? courses.find((c) => c.id === initial.course_id)
    : undefined
  const initialColor =
    initialCourse?.color ??
    (initial ? getCourseColor(initial.course_name) : COURSE_COLORS[0])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: initial
      ? {
          title: initial.title,
          course_id: initial.course_id ?? '',
          course_name: initial.course_name,
          course_color: initialColor,
          category: initial.category,
          notes: initial.notes ?? '',
          submission_url: initial.submission_url ?? '',
          given_at: toDatetimeLocal(initial.given_at),
          deadline_at: toDatetimeLocal(initial.deadline_at),
        }
      : {
          title: '',
          course_id: '',
          course_name: '',
          course_color: COURSE_COLORS[0],
          category: 'mandiri',
          notes: '',
          submission_url: '',
          given_at: toDatetimeLocal(new Date().toISOString()),
          deadline_at: '',
        },
  })

  const courseId = watch('course_id') ?? ''
  const courseColor = normalizeCourseColor(watch('course_color'))
  const selectedCourse = courses.find((c) => c.id === courseId)
  const isNewCourse = !selectedCourse

  const handleCourseChange = (value: string) => {
    setValue('course_id', value, { shouldValidate: true })
    const course = courses.find((c) => c.id === value)
    if (course) {
      setValue('course_name', course.name, { shouldValidate: true })
      setValue('course_color', course.color, { shouldValidate: true })
    } else {
      setValue('course_name', '', { shouldValidate: true })
      setValue('course_color', COURSE_COLORS[0], { shouldValidate: true })
    }
  }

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
      <p className="kt-error">{errors[name]?.message}</p>
    ) : null

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="kt-card space-y-6">
      <div>
        <label htmlFor="title" className={labelClass}>
          Judul Tugas <span className="text-danger-text">*</span>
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

      <div className="kt-subpanel space-y-4 bg-surface-elevated p-4 sm:p-5">
        <div>
          <label htmlFor="course_id" className={labelClass}>
            Mata Kuliah <span className="text-danger-text">*</span>
          </label>
          {courses.length > 0 ? (
            <select
              id="course_id"
              className={inputClass}
              value={selectedCourse ? selectedCourse.id : ''}
              onChange={(e) => handleCourseChange(e.target.value)}
            >
              <option value="">＋ Mata kuliah baru…</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="font-body text-base text-muted">
              Belum ada mata kuliah tersimpan. Isi nama dan pilih warna di bawah
              — mata kuliah akan otomatis tersimpan.
            </p>
          )}
        </div>

        {isNewCourse ? (
          <>
            <div>
              <label htmlFor="course_name" className={labelClass}>
                {courses.length > 0 ? 'Nama Mata Kuliah Baru' : 'Nama Mata Kuliah'}{' '}
                <span className="text-danger-text">*</span>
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

            <div>
              <span className={labelClass}>Warna Badge Mata Kuliah</span>
              <div className="flex flex-wrap items-center gap-3">
                {COURSE_COLOR_OPTIONS.map((option) => {
                  const active =
                    normalizeCourseColor(courseColor) === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      title={option.label}
                      aria-label={`Pilih warna ${option.label}`}
                      aria-pressed={active}
                      onClick={() =>
                        setValue('course_color', option.value, {
                          shouldValidate: true,
                        })
                      }
                      className={`h-10 w-10 rounded-full border-2 border-surface shadow-sm transition-all duration-200 ${
                        active
                          ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface-muted'
                          : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: option.value }}
                    />
                  )
                })}
                <label className="ml-1 inline-flex items-center gap-2 font-body text-base font-bold text-muted">
                  <input
                    type="color"
                    value={courseColor}
                    onChange={(e) =>
                      setValue('course_color', e.target.value, {
                        shouldValidate: true,
                      })
                    }
                    className="h-10 w-14 cursor-pointer rounded-xl border border-border bg-surface p-1 accent-primary"
                    aria-label="Warna custom"
                  />
                  Custom
                </label>
              </div>
              <input type="hidden" {...register('course_color')} />
              {fieldError('course_color')}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2 font-body text-base text-muted">
            <span
              className="kt-chip kt-chip-course"
              style={courseBadgeStyle(selectedCourse.color)}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                style={{ backgroundColor: selectedCourse.color }}
              />
              {selectedCourse.name}
            </span>
            <span className="text-base text-muted">
              Mata kuliah tersimpan akan dipakai ulang.
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={labelClass}>
            Jenis Tugas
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
            className={`${inputClass} font-mono text-base`}
            {...register('given_at')}
          />
          {fieldError('given_at')}
        </div>
      </div>

      <div>
        <label htmlFor="deadline_at" className={labelClass}>
          Tanggal Tenggat <span className="text-danger-text">*</span>
        </label>
        <input
          id="deadline_at"
          type="datetime-local"
          className={`${inputClass} font-mono text-base`}
          {...register('deadline_at')}
        />
        <p className="kt-help">Waktu dalam WIB (Asia/Jakarta).</p>
        {fieldError('deadline_at')}
      </div>

      <div>
        <label htmlFor="submission_url" className={labelClass}>
          Link Pengumpulan{' '}
          <span className="font-normal text-muted">(opsional)</span>
        </label>
        <input
          id="submission_url"
          type="url"
          maxLength={2048}
          placeholder="https://lms.kampus.ac.id/… atau https://drive.google.com/…"
          className={`${inputClass} font-mono text-base`}
          {...register('submission_url')}
        />
        <p className="kt-help">
          Tautan LMS, Google Drive, GitHub, dsb. Akan tampil sebagai tombol
          &quot;Buka Pengumpulan&quot;.
        </p>
        {fieldError('submission_url')}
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
        <p className="kt-help">
          URL yang ditulis akan otomatis bisa diklik di halaman detail.
        </p>
        {fieldError('notes')}
      </div>

      {serverError ? (
        <p
          role="alert"
          className="kt-alert-danger px-4 py-3 font-body text-base font-bold"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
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
