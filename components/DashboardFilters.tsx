'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Course } from '@/lib/types'
import { categoryLabels, statusLabels } from '@/lib/format'
import { inputClass, labelClass, btnPrimary, btnGhost } from '@/lib/ui'
import { SearchIcon } from '@/components/Icons'

type FilterKey = 'q' | 'course' | 'category' | 'status'

/**
 * Pencarian judul + filter terstruktur (mata kuliah, jenis tugas, status).
 * Semua filter disimpan di URL agar bisa di-refresh / dibagikan.
 */
export function DashboardFilters({
  q,
  course,
  category,
  status,
  hideDone,
  view,
  courses,
}: {
  q: string
  course: string
  category: string
  status: string
  hideDone: boolean
  view: string
  courses: Course[]
}) {
  const router = useRouter()
  const [query, setQuery] = useState(q)

  useEffect(() => {
    setQuery(q)
  }, [q])

  const apply = (overrides: Partial<Record<FilterKey, string>> = {}) => {
    const next = {
      q: query,
      course,
      category,
      status,
      ...overrides,
    }

    const params = new URLSearchParams()
    const trimmedQ = next.q.trim()
    if (trimmedQ) params.set('q', trimmedQ)
    if (next.course) params.set('course', next.course)
    if (next.category) params.set('category', next.category)
    if (next.status) params.set('status', next.status)
    if (hideDone) params.set('hide_done', '1')
    if (view && view !== 'list') params.set('view', view)

    const qs = params.toString()
    router.push(qs ? `/dashboard?${qs}` : '/dashboard')
  }

  const hasActiveFilter = Boolean(q || course || category || status)

  const reset = () => {
    setQuery('')
    apply({ q: '', course: '', category: '', status: '' })
  }

  return (
    <div className="kt-card">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          apply({ q: query })
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
      >
        <label htmlFor="task-search" className="sr-only">
          Cari judul tugas
        </label>
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            id="task-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari judul tugas…"
            className={`${inputClass} pl-12`}
          />
        </div>
        <button type="submit" className={`${btnPrimary} shrink-0`}>
          <SearchIcon className="h-5 w-5" />
          Cari
        </button>
      </form>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="filter-course" className={labelClass}>
            Mata Kuliah
          </label>
          <select
            id="filter-course"
            value={course}
            onChange={(event) => apply({ course: event.target.value, q: query })}
            className={inputClass}
          >
            <option value="">Semua Mata Kuliah</option>
            {courses.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className={labelClass}>
            Jenis Tugas
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(event) => apply({ category: event.target.value, q: query })}
            className={inputClass}
          >
            <option value="">Semua Jenis</option>
            {(Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).map(
              (key) => (
                <option key={key} value={key}>
                  {categoryLabels[key]}
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className={labelClass}>
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(event) => apply({ status: event.target.value, q: query })}
            className={inputClass}
          >
            <option value="">Semua Status</option>
            {(Object.keys(statusLabels) as Array<keyof typeof statusLabels>).map(
              (key) => (
                <option key={key} value={key}>
                  {statusLabels[key]}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {hasActiveFilter ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="font-body text-base text-muted">
            Filter aktif — papan tugas menampilkan hasil pencarian.
          </p>
          <button type="button" onClick={reset} className={btnGhost}>
            Reset Filter
          </button>
        </div>
      ) : null}
    </div>
  )
}
