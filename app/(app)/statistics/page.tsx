import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  addDays,
  endOfMonth,
  format,
  startOfMonth,
  startOfWeek,
  subWeeks,
} from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { createClient } from '@/lib/supabase/server'
import { getDeadlineStatus } from '@/lib/deadline'
import { courseBadgeStyle, getCourseColor } from '@/lib/course'
import { parseWibDateKey, wibDateKey, wibToday } from '@/lib/stats'
import type { Course, TaskWithRelations, TaskWithStatus } from '@/lib/types'
import { btnGhost } from '@/lib/ui'
import {
  AlertTriangleIcon,
  CheckIcon,
  ClipboardListIcon,
  ClockIcon,
  StarIcon,
} from '@/components/Icons'

export const metadata = { title: 'Statistik' }

export const dynamic = 'force-dynamic'

interface CourseStat {
  name: string
  color: string
  total: number
  completed: number
  active: number
  overdue: number
}

function completionDateKey(task: TaskWithRelations): string | null {
  return task.completed_at ? wibDateKey(task.completed_at) : null
}

export default async function StatisticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [tasksResult, coursesResult] = await Promise.all([
    supabase
      .from('tasks_with_status')
      .select('*')
      .order('deadline_at', { ascending: true }),
    supabase.from('courses').select('*').order('name', { ascending: true }),
  ])

  if (tasksResult.error) {
    throw new Error(`Gagal memuat tugas: ${tasksResult.error.message}`)
  }

  const courses = (coursesResult.data ?? []) as Course[]
  const courseById = new Map(courses.map((course) => [course.id, course]))
  const courseByName = new Map(
    courses.map((course) => [course.name.toLowerCase(), course])
  )

  const tasks: TaskWithRelations[] = (
    (tasksResult.data ?? []) as TaskWithStatus[]
  ).map((task) => {
    let course: Course | null = null
    if (task.course_id) course = courseById.get(task.course_id) ?? null
    if (!course) {
      course = courseByName.get(task.course_name.toLowerCase()) ?? null
    }
    return { ...task, course }
  })

  // ---- 1. Tingkat ketepatan waktu (On-Time Rate) --------------------------
  const completed = tasks.filter((t) => t.status === 'selesai')
  const onTime = completed.filter(
    (t) =>
      t.completed_at !== null &&
      new Date(t.completed_at).getTime() <= new Date(t.deadline_at).getTime()
  ).length
  const late = completed.length - onTime
  const onTimeRate =
    completed.length > 0 ? Math.round((onTime / completed.length) * 100) : 0

  const activeTasks = tasks.filter((t) => t.status !== 'selesai')
  const overdueCount = activeTasks.filter(
    (t) => getDeadlineStatus(t.deadline_at, t.status) === 'terlewat'
  ).length

  // ---- 2. Distribusi tugas per mata kuliah --------------------------------
  const statMap = new Map<string, CourseStat>()
  for (const task of tasks) {
    const name = task.course?.name ?? task.course_name
    const key = name.toLowerCase()
    const existing = statMap.get(key)
    const stat: CourseStat =
      existing ?? {
        name,
        color: task.course?.color ?? getCourseColor(name),
        total: 0,
        completed: 0,
        active: 0,
        overdue: 0,
      }

    stat.total += 1
    if (task.status === 'selesai') {
      stat.completed += 1
    } else {
      stat.active += 1
      if (getDeadlineStatus(task.deadline_at, task.status) === 'terlewat') {
        stat.overdue += 1
      }
    }
    statMap.set(key, stat)
  }
  const courseStats = Array.from(statMap.values()).sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name)
  )

  // ---- 3. Ringkasan mingguan / bulanan & tren 8 minggu --------------------
  const today = wibToday()
  const thisWeekStart = startOfWeek(today, { weekStartsOn: 1 })
  const thisWeekEnd = addDays(thisWeekStart, 7)
  const thisMonthStart = startOfMonth(today)
  const thisMonthEnd = addDays(endOfMonth(today), 1)

  const completedDates = completed
    .map(completionDateKey)
    .filter((key): key is string => key !== null)
    .map(parseWibDateKey)

  const countInRange = (start: Date, end: Date) =>
    completedDates.filter((date) => date >= start && date < end).length

  const completedThisWeek = countInRange(thisWeekStart, thisWeekEnd)
  const completedThisMonth = countInRange(thisMonthStart, thisMonthEnd)

  const weeklyTrend = Array.from({ length: 8 }, (_, index) => {
    const start = startOfWeek(subWeeks(today, 7 - index), { weekStartsOn: 1 })
    const end = addDays(start, 7)
    return {
      label: format(start, 'd MMM', { locale: localeId }),
      count: countInRange(start, end),
      isCurrent: index === 7,
    }
  })
  const maxWeeklyCount = Math.max(1, ...weeklyTrend.map((item) => item.count))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kt-eyebrow">Analitik Tugas</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Statistik Produktivitas
          </h1>
          <p className="mt-2 font-body text-base text-muted">
            Pantau ketepatan waktu, sebaran misi, dan tren penyelesaianmu.
          </p>
        </div>
        <Link href="/dashboard" className={btnGhost}>
          ← Kembali ke Papan Misi
        </Link>
      </div>

      {/* Ringkasan angka utama */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        <MiniStat
          label="Total Misi"
          value={tasks.length}
          tone="total"
          icon={<ClipboardListIcon className="h-5 w-5" />}
        />
        <MiniStat
          label="Selesai"
          value={completed.length}
          tone="success"
          icon={<CheckIcon className="h-5 w-5" />}
        />
        <MiniStat
          label="Sedang Aktif"
          value={activeTasks.length}
          tone="active"
          icon={<ClockIcon className="h-5 w-5" />}
        />
        <MiniStat
          label="Terlewat"
          value={overdueCount}
          tone="danger"
          icon={<AlertTriangleIcon className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* On-time rate */}
        <section className="kt-card kt-card-hover lg:col-span-2">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Tingkat Ketepatan Waktu
          </h2>
          <p className="mt-1.5 font-body text-base text-muted">
            Misi selesai sebelum/sepas tenggat dibanding total misi selesai.
          </p>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <OnTimeRing rate={onTimeRate} />
            <dl className="w-full space-y-2.5 font-body text-base">
              <div className="kt-alert-success flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="inline-flex items-center gap-2 font-bold">
                  <CheckIcon className="h-5 w-5" />
                  Tepat waktu
                </dt>
                <dd className="font-heading text-lg font-bold tabular-nums">
                  {onTime}
                </dd>
              </div>
              <div className="kt-alert-danger flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="inline-flex items-center gap-2 font-bold">
                  <ClockIcon className="h-5 w-5" />
                  Terlambat
                </dt>
                <dd className="font-heading text-lg font-bold tabular-nums">
                  {late}
                </dd>
              </div>
              <div className="kt-subpanel flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="font-bold text-muted">Total selesai</dt>
                <dd className="font-heading text-lg font-bold tabular-nums text-foreground">
                  {completed.length}
                </dd>
              </div>
            </dl>
          </div>

          {completed.length === 0 ? (
            <p className="mt-4 font-body text-base text-muted">
              Belum ada misi selesai. Selesaikan tugas pertamamu untuk melihat
              statistik ketepatan waktu.
            </p>
          ) : null}
        </section>

        {/* Ringkasan mingguan + tren */}
        <section className="kt-card kt-card-hover lg:col-span-3">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Ringkasan Mingguan &amp; Bulanan
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="kt-subpanel-sun p-4 sm:p-5">
              <p className="inline-flex items-center gap-2 font-heading text-base font-bold text-sun-text">
                <StarIcon className="h-5 w-5" />
                Selesai minggu ini
              </p>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-foreground">
                {completedThisWeek}
              </p>
              <p className="mt-1 font-body text-sm text-muted">
                Minggu dimulai Senin (WIB)
              </p>
            </div>
            <div className="kt-subpanel-primary p-4 sm:p-5">
              <p className="font-heading text-base font-bold text-primary-text">
                Selesai bulan ini
              </p>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-foreground">
                {completedThisMonth}
              </p>
              <p className="mt-1 font-body text-sm text-muted">
                {format(today, 'MMMM yyyy', { locale: localeId })}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-base font-bold text-muted">
                Tren penyelesaian 8 minggu
              </h3>
              <span className="font-mono text-sm text-muted">
                maks. {maxWeeklyCount} misi/minggu
              </span>
            </div>
            <div className="mt-3 overflow-x-auto pb-1">
              <div
                className="flex h-44 min-w-[460px] items-end gap-2"
                role="img"
                aria-label="Grafik tren penyelesaian tugas selama 8 minggu terakhir"
              >
                {weeklyTrend.map((item, index) => {
                  const heightPercent =
                    item.count === 0
                      ? 0
                      : Math.max(8, Math.round((item.count / maxWeeklyCount) * 100))
                  return (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                      title={`${item.label}: ${item.count} misi selesai`}
                    >
                      <span
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          item.count > 0
                            ? item.isCurrent
                              ? 'text-primary-text'
                              : 'text-foreground'
                            : 'text-muted'
                        }`}
                      >
                        {item.count}
                      </span>
                      <div className="flex w-full flex-1 items-end justify-center border-b border-border">
                        <div
                          className={`w-full max-w-8 rounded-t-lg transition-all duration-500 ease-out ${
                            item.isCurrent
                              ? 'bg-primary'
                              : 'bg-leaf opacity-70 hover:opacity-100'
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span
                        className={`w-full truncate text-center font-body text-sm ${
                          item.isCurrent
                            ? 'font-bold text-primary-text'
                            : 'text-muted'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Distribusi per mata kuliah */}
      <section className="kt-card kt-card-hover">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Distribusi Misi per Mata Kuliah
            </h2>
            <p className="mt-1.5 font-body text-base text-muted">
              Jumlah misi selesai dibanding misi aktif di setiap mata kuliah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="kt-chip kt-chip-success">
              <CheckIcon className="h-4 w-4" />
              Selesai
            </span>
            <span className="kt-chip kt-chip-primary">
              <ClockIcon className="h-4 w-4" />
              Aktif
            </span>
          </div>
        </div>

        {courseStats.length === 0 ? (
          <p className="mt-4 font-body text-base text-muted">
            Belum ada data tugas untuk ditampilkan.
          </p>
        ) : (
          <ul className="mt-5 space-y-6">
            {courseStats.map((stat) => {
              const completedPct = (stat.completed / stat.total) * 100
              const activePct = (stat.active / stat.total) * 100
              return (
                <li key={stat.name}>
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span
                        className="kt-chip kt-chip-course max-w-full"
                        style={courseBadgeStyle(stat.color)}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                          style={{ backgroundColor: stat.color }}
                        />
                        <span className="truncate">{stat.name}</span>
                      </span>
                      {stat.overdue > 0 ? (
                        <span className="kt-chip kt-chip-danger kt-chip-danger-strong">
                          <AlertTriangleIcon className="h-4 w-4" />
                          {stat.overdue} terlewat
                        </span>
                      ) : null}
                    </div>
                    <p className="font-body text-base text-muted">
                      <span className="font-heading font-bold text-foreground">
                        {stat.completed}
                      </span>{' '}
                      selesai ·{' '}
                      <span className="font-heading font-bold text-foreground">
                        {stat.active}
                      </span>{' '}
                      aktif · total {stat.total}
                    </p>
                  </div>

                  <div
                    className="kt-progress mt-2.5"
                    role="img"
                    aria-label={`${stat.name}: ${stat.completed} selesai, ${stat.active} aktif`}
                  >
                    <div
                      className="kt-progress-bar"
                      style={{ width: `${completedPct}%` }}
                    />
                    <div
                      className="kt-progress-bar bg-primary"
                      style={{ width: `${activePct}%` }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between font-mono text-sm text-muted">
                    <span>{Math.round(completedPct)}% selesai</span>
                    <span>{Math.round(activePct)}% aktif</span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function OnTimeRing({ rate }: { rate: number }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(100, Math.max(0, rate))
  const offset = circumference * (1 - clamped / 100)
  const ringColorClass =
    rate >= 80
      ? 'text-success'
      : rate >= 50
        ? 'text-primary'
        : 'text-danger-text'

  return (
    <div
      className="relative h-36 w-36 shrink-0"
      role="img"
      aria-label={`Tingkat ketepatan waktu ${rate}%`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-muted-soft"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={ringColorClass}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <span className="font-mono text-3xl font-bold tabular-nums text-foreground">
          {rate}%
        </span>
        <span className="mt-0.5 font-heading text-sm font-bold uppercase tracking-wider text-muted">
          Tepat Waktu
        </span>
      </div>
    </div>
  )
}

const toneClasses = {
  total: {
    iconWrap: 'bg-primary-soft text-primary-text',
    value: 'text-foreground',
  },
  success: {
    iconWrap: 'bg-success-bg text-success',
    value: 'text-success',
  },
  active: {
    iconWrap: 'bg-primary-soft text-primary-text',
    value: 'text-primary-text',
  },
  danger: {
    iconWrap: 'bg-danger-bg text-danger-text',
    value: 'text-danger-text',
  },
} as const

function MiniStat({
  label,
  value,
  tone,
  icon,
}: {
  label: string
  value: number
  tone: keyof typeof toneClasses
  icon: React.ReactNode
}) {
  const styles = toneClasses[tone]
  return (
    <div className="kt-card kt-card-hover">
      <div className="flex items-start justify-between gap-2">
        <p className="font-heading text-base font-bold text-muted">{label}</p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${styles.iconWrap}`}
        >
          {icon}
        </span>
      </div>
      <p
        className={`mt-3 font-mono text-3xl font-bold tabular-nums sm:text-4xl ${styles.value}`}
      >
        {value}
      </p>
    </div>
  )
}
