import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { formatInTimeZone } from 'date-fns-tz'
import { createClient } from '@/lib/supabase/server'
import { getDeadlineStatus } from '@/lib/deadline'
import { TIMEZONE } from '@/lib/format'
import type {
  Course,
  Subtask,
  TaskCategory,
  TaskStatus,
  TaskWithRelations,
  TaskWithStatus,
} from '@/lib/types'
import { TaskCard } from '@/components/TaskCard'
import { HideDoneToggle } from '@/components/HideDoneToggle'
import { DashboardFilters } from '@/components/DashboardFilters'
import { TaskCalendar } from '@/components/TaskCalendar'
import {
  AlertTriangleIcon,
  ClipboardListIcon,
  ClockIcon,
} from '@/components/Icons'
import { btnPrimary } from '@/lib/ui'

export const metadata = { title: 'Papan Misi' }

// Halaman butuh sesi login + query realtime — jangan diprerender saat build.
export const dynamic = 'force-dynamic'

const CATEGORIES: TaskCategory[] = ['mandiri', 'kelompok', 'projek']
const STATUSES: TaskStatus[] = ['belum_dikerjakan', 'dikerjakan', 'selesai']

function isCategory(value: string): value is TaskCategory {
  return (CATEGORIES as string[]).includes(value)
}

function isStatus(value: string): value is TaskStatus {
  return (STATUSES as string[]).includes(value)
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    hide_done?: string
    q?: string
    course?: string
    category?: string
    status?: string
    view?: string
  }>
}) {
  const params = await searchParams
  const hideDone = params.hide_done === '1'
  const q = (params.q ?? '').trim()
  const courseFilter = (params.course ?? '').trim()
  const categoryFilter =
    params.category && isCategory(params.category) ? params.category : ''
  const statusFilter =
    params.status && isStatus(params.status) ? params.status : ''
  const view = params.view === 'calendar' ? 'calendar' : 'list'

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // FR-02: daftar tugas diurutkan deadline terdekat, sekaligus relasi
  // mata kuliah dan sub-tugas untuk kartu tugas.
  const [tasksResult, coursesResult, subtasksResult] = await Promise.all([
    supabase
      .from('tasks_with_status')
      .select('*')
      .order('deadline_at', { ascending: true }),
    supabase.from('courses').select('*').order('name', { ascending: true }),
    supabase
      .from('subtasks')
      .select('*')
      .order('position', { ascending: true })
      .order('created_at', { ascending: true }),
  ])

  if (tasksResult.error) {
    throw new Error(`Gagal memuat tugas: ${tasksResult.error.message}`)
  }

  const courses = (coursesResult.data ?? []) as Course[]
  const subtasks = (subtasksResult.data ?? []) as Subtask[]
  const courseById = new Map(courses.map((course) => [course.id, course]))
  const courseByName = new Map(
    courses.map((course) => [course.name.toLowerCase(), course])
  )
  const subtasksByTask = new Map<string, Subtask[]>()
  for (const subtask of subtasks) {
    const list = subtasksByTask.get(subtask.task_id)
    if (list) list.push(subtask)
    else subtasksByTask.set(subtask.task_id, [subtask])
  }

  const tasks: TaskWithRelations[] = (
    (tasksResult.data ?? []) as TaskWithStatus[]
  ).map((task) => {
    let course: Course | null = null
    if (task.course_id) course = courseById.get(task.course_id) ?? null
    if (!course) {
      course = courseByName.get(task.course_name.toLowerCase()) ?? null
    }
    return {
      ...task,
      course,
      subtasks: subtasksByTask.get(task.id) ?? [],
    }
  })

  const active = tasks.filter((t) => t.status !== 'selesai')

  // Ringkasan dihitung dari tugas aktif, apa pun status filter (FR-05).
  const summary = {
    aktif: active.length,
    mendekati: active.filter(
      (t) => getDeadlineStatus(t.deadline_at, t.status) === 'mendekati_deadline'
    ).length,
    terlewat: active.filter(
      (t) => getDeadlineStatus(t.deadline_at, t.status) === 'terlewat'
    ).length,
  }

  const selectedCourse = courseFilter
    ? courseById.get(courseFilter) ?? null
    : null

  const visible = tasks.filter((task) => {
    if (q && !task.title.toLowerCase().includes(q.toLowerCase())) return false

    if (courseFilter) {
      const matchesById = task.course_id === courseFilter
      const matchesByName =
        selectedCourse !== null &&
        task.course_name.toLowerCase() === selectedCourse.name.toLowerCase()
      if (!matchesById && !matchesByName) return false
    }

    if (categoryFilter && task.category !== categoryFilter) return false
    if (statusFilter && task.status !== statusFilter) return false
    if (hideDone && task.status === 'selesai') return false

    return true
  })

  const hasActiveFilter = Boolean(
    q || courseFilter || categoryFilter || statusFilter || hideDone
  )

  const baseParams = new URLSearchParams()
  if (hideDone) baseParams.set('hide_done', '1')
  if (q) baseParams.set('q', q)
  if (courseFilter) baseParams.set('course', courseFilter)
  if (categoryFilter) baseParams.set('category', categoryFilter)
  if (statusFilter) baseParams.set('status', statusFilter)

  const baseQuery = baseParams.toString()
  const listHref = baseQuery ? `/dashboard?${baseQuery}` : '/dashboard'
  const calendarParams = new URLSearchParams(baseParams)
  calendarParams.set('view', 'calendar')
  const calendarHref = `/dashboard?${calendarParams.toString()}`

  const todayKey = formatInTimeZone(new Date(), TIMEZONE, 'yyyy-MM-dd')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kt-eyebrow">Dashboard Tugas Kuliah</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Papan Misi
          </h1>
          <p className="mt-2 font-body text-base text-muted">
            Daftar tugas kuliahmu tersusun sebagai misi — diurutkan dari tenggat
            terdekat.
          </p>
        </div>
        <Link href="/tasks/new" className={btnPrimary}>
          + Tambah Misi
        </Link>
      </div>

      {/* Ringkasan (FR-02) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <SummaryCard
          label="Misi Aktif"
          value={summary.aktif}
          icon={<ClipboardListIcon className="h-6 w-6" />}
          tone="active"
        />
        <SummaryCard
          label="Mendesak (≤48 jam)"
          value={summary.mendekati}
          icon={<ClockIcon className="h-6 w-6" />}
          tone="warning"
        />
        <SummaryCard
          label="Terlewat"
          value={summary.terlewat}
          icon={<AlertTriangleIcon className="h-6 w-6" />}
          tone="danger"
        />
      </div>

      <DashboardFilters
        q={q}
        course={courseFilter}
        category={categoryFilter}
        status={statusFilter}
        hideDone={hideDone}
        view={view}
        courses={courses}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Suspense>
          <HideDoneToggle hideDone={hideDone} />
        </Suspense>

        <div
          className="kt-tabs"
          role="group"
          aria-label="Mode tampilan tugas"
        >
          <Link
            href={listHref}
            aria-current={view === 'list' ? 'page' : undefined}
            className={`kt-tab ${view === 'list' ? 'kt-tab-active' : ''}`}
          >
            Daftar
          </Link>
          <Link
            href={calendarHref}
            aria-current={view === 'calendar' ? 'page' : undefined}
            className={`kt-tab ${view === 'calendar' ? 'kt-tab-active' : ''}`}
          >
            Kalender
          </Link>
        </div>
      </div>

      {view === 'calendar' ? (
        <TaskCalendar tasks={visible} todayKey={todayKey} />
      ) : visible.length === 0 ? (
        <div className="kt-card border-dashed p-10 text-center">
          <p className="font-heading text-xl font-bold text-foreground">
            {tasks.length === 0
              ? 'Belum ada misi.'
              : hasActiveFilter
                ? 'Tidak ada misi yang cocok dengan filter.'
                : 'Tidak ada misi yang ditampilkan.'}
          </p>
          <p className="mt-2 font-body text-base text-muted">
            {tasks.length === 0
              ? 'Papan misi masih kosong. Tambahkan tugas pertamamu agar tidak ada tenggat yang terlewat.'
              : hasActiveFilter
                ? 'Coba ubah kata kunci/filter atau reset filter.'
                : 'Coba matikan toggle "Sembunyikan tugas selesai".'}
          </p>
          {tasks.length === 0 ? (
            <Link href="/tasks/new" className={`${btnPrimary} mt-5 inline-flex`}>
              + Tambah Misi
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="space-y-5">
          {visible.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const summaryToneClasses = {
  active: {
    iconWrap: 'bg-primary-soft text-primary-text',
    value: 'text-foreground',
  },
  warning: {
    iconWrap: 'bg-danger-bg text-danger-text',
    value: 'text-danger-text',
  },
  danger: {
    iconWrap: 'bg-danger-bg text-danger-text',
    value: 'text-danger-text',
  },
} as const

function SummaryCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string
  value: number
  icon: ReactNode
  tone: keyof typeof summaryToneClasses
}) {
  const styles = summaryToneClasses[tone]
  return (
    <div className="kt-card kt-card-hover">
      <div className="flex items-start justify-between gap-3">
        <p className="font-heading text-base font-bold text-muted">
          {label}
        </p>
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${styles.iconWrap}`}
        >
          {icon}
        </span>
      </div>
      <p className={`mt-4 font-mono text-4xl font-bold tabular-nums ${styles.value}`}>
        {value}
      </p>
    </div>
  )
}
