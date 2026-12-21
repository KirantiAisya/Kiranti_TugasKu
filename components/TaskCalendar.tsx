'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { formatInTimeZone } from 'date-fns-tz'
import type { TaskWithRelations } from '@/lib/types'
import { getDeadlineStatus, type DeadlineStatus } from '@/lib/deadline'
import { TIMEZONE, formatWIB } from '@/lib/format'
import {
  DeadlineBadge,
  DeadlineIcon,
  deadlineStatusLabels,
} from '@/components/DeadlineBadge'
import { btnGhost } from '@/lib/ui'

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const chipStyles: Record<DeadlineStatus, string> = {
  aman: 'kt-chip kt-chip-primary',
  mendekati_deadline: 'kt-chip kt-chip-danger',
  terlewat: 'kt-chip kt-chip-danger kt-chip-danger-strong',
  selesai: 'kt-chip kt-chip-success',
}

const legendStatuses: DeadlineStatus[] = [
  'aman',
  'mendekati_deadline',
  'terlewat',
  'selesai',
]

/** Tanggal lokal (tanpa jam) dari string yyyy-MM-dd (tanggal WIB). */
function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

/** Kunci tanggal WIB (yyyy-MM-dd) dari timestamp ISO. */
function wibDateKey(iso: string): string {
  return formatInTimeZone(new Date(iso), TIMEZONE, 'yyyy-MM-dd')
}

/**
 * Tampilan kalender bulanan deadline tugas dengan tema Skylearn.
 * Setiap status dipasangkan ikon + warna + label teks.
 */
export function TaskCalendar({
  tasks,
  todayKey,
}: {
  tasks: TaskWithRelations[]
  /** Tanggal hari ini dalam WIB, format yyyy-MM-dd (dihitung di server). */
  todayKey: string
}) {
  const [month, setMonth] = useState<Date>(() => parseDateKey(todayKey))

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
      }),
    [month]
  )

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskWithRelations[]>()
    const sorted = [...tasks].sort(
      (a, b) =>
        new Date(a.deadline_at).getTime() - new Date(b.deadline_at).getTime()
    )
    for (const task of sorted) {
      const key = wibDateKey(task.deadline_at)
      const list = map.get(key)
      if (list) list.push(task)
      else map.set(key, [task])
    }
    return map
  }, [tasks])

  const monthKey = format(month, 'yyyy-MM')
  const monthTasks = tasks
    .filter((task) => wibDateKey(task.deadline_at).startsWith(monthKey))
    .sort(
      (a, b) =>
        new Date(a.deadline_at).getTime() - new Date(b.deadline_at).getTime()
    )

  return (
    <div className="space-y-5">
      <div className="kt-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMonth((m) => subMonths(m, 1))}
              className={`${btnGhost} px-4`}
              aria-label="Bulan sebelumnya"
            >
              ←
            </button>
            <h2 className="min-w-[10.5rem] text-center font-heading text-xl font-bold capitalize text-foreground">
              {format(month, 'MMMM yyyy', { locale: localeId })}
            </h2>
            <button
              type="button"
              onClick={() => setMonth((m) => addMonths(m, 1))}
              className={`${btnGhost} px-4`}
              aria-label="Bulan berikutnya"
            >
              →
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMonth(parseDateKey(todayKey))}
            className={btnGhost}
          >
            Hari Ini
          </button>
        </div>

        <div className="mt-4 overflow-x-auto pb-1">
          <div className="min-w-[760px] overflow-hidden rounded-2xl border border-border">
            <div className="grid grid-cols-7 bg-surface-muted">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="border-b border-border py-3 text-center font-heading text-sm font-bold uppercase tracking-wider text-muted"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-border">
              {days.map((day) => {
                const key = format(day, 'yyyy-MM-dd')
                const dayTasks = tasksByDate.get(key) ?? []
                const inMonth = isSameMonth(day, month)
                const isToday = key === todayKey

                return (
                  <div
                    key={key}
                    className={`min-h-[128px] p-2 transition-colors duration-200 sm:min-h-[148px] ${
                      inMonth ? 'bg-surface-elevated' : 'bg-surface-muted'
                    } ${isToday ? 'ring-2 ring-inset ring-primary' : ''}`}
                  >
                    <div
                      className={`mb-1.5 flex items-center justify-between ${
                        inMonth ? 'text-foreground' : 'text-muted-soft'
                      }`}
                    >
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-sm ${
                          isToday
                            ? 'bg-primary-solid font-bold text-primary-foreground'
                            : ''
                        }`}
                      >
                        {format(day, 'd')}
                      </span>
                      {dayTasks.length > 3 ? (
                        <span className="font-mono text-sm font-semibold text-muted">
                          {dayTasks.length}
                        </span>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      {dayTasks.slice(0, 3).map((task) => {
                        const status = getDeadlineStatus(
                          task.deadline_at,
                          task.status
                        )
                        return (
                          <Link
                            key={task.id}
                            href={`/tasks/${task.id}/edit`}
                            title={`${task.title} · ${formatWIB(task.deadline_at)}`}
                            className={`flex w-full min-w-0 items-center gap-1 overflow-hidden px-2 py-1 text-sm transition-colors duration-200 hover:brightness-95 ${chipStyles[status]}`}
                          >
                            <DeadlineIcon
                              status={status}
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span className="min-w-0 truncate">{task.title}</span>
                          </Link>
                        )
                      })}
                      {dayTasks.length > 3 ? (
                        <p className="px-1 font-body text-sm font-bold text-muted">
                          +{dayTasks.length - 3} tugas lain
                        </p>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {legendStatuses.map((status) => (
            <span key={status} className={chipStyles[status]}>
              <DeadlineIcon status={status} />
              {deadlineStatusLabels[status]}
            </span>
          ))}
        </div>
      </div>

      <div className="kt-card">
        <h3 className="font-heading text-xl font-bold text-foreground">
          Tenggat bulan {format(month, 'MMMM yyyy', { locale: localeId })}
        </h3>
        {monthTasks.length === 0 ? (
          <p className="mt-2 font-body text-base text-muted">
            Tidak ada tugas yang jatuh tempo pada bulan ini.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {monthTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/tasks/${task.id}/edit`}
                    className="break-words font-heading text-base font-bold text-foreground transition-colors duration-200 hover:text-primary-text hover:underline"
                  >
                    {task.title}
                  </Link>
                  <p className="mt-1 font-body text-sm text-muted">
                    {task.course_name} ·{' '}
                    <span className="font-mono font-semibold text-primary-text">
                      {formatWIB(task.deadline_at)}
                    </span>
                  </p>
                </div>
                <DeadlineBadge
                  status={getDeadlineStatus(task.deadline_at, task.status)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
