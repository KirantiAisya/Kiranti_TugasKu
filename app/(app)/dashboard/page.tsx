import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getDeadlineStatus } from '@/lib/deadline'
import type { TaskWithStatus } from '@/lib/types'
import { TaskCard } from '@/components/TaskCard'
import { HideDoneToggle } from '@/components/HideDoneToggle'
import { btnPrimary } from '@/lib/ui'

export const metadata = { title: 'Dashboard' }

// Halaman butuh sesi login + query realtime — jangan diprerender saat build.
export const dynamic = 'force-dynamic'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ hide_done?: string }>
}) {
  const { hide_done } = await searchParams
  const hideDone = hide_done === '1'

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // FR-02: daftar tugas diurutkan deadline terdekat.
  const { data, error } = await supabase
    .from('tasks_with_status')
    .select('*')
    .order('deadline_at', { ascending: true })

  if (error) {
    throw new Error(`Gagal memuat tugas: ${error.message}`)
  }

  const tasks = (data ?? []) as TaskWithStatus[]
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

  const visible = hideDone
    ? tasks.filter((t) => t.status !== 'selesai')
    : tasks

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Tugas</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tugas diurutkan dari deadline terdekat.
          </p>
        </div>
        <Link href="/tasks/new" className={btnPrimary}>
          + Tambah Tugas
        </Link>
      </div>

      {/* Ringkasan (FR-02) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Tugas Aktif"
          value={summary.aktif}
          className="bg-blue-50 text-blue-900 ring-blue-600/10"
        />
        <SummaryCard
          label="Mendekati Deadline"
          value={summary.mendekati}
          className="bg-amber-50 text-amber-900 ring-amber-600/10"
        />
        <SummaryCard
          label="Terlewat"
          value={summary.terlewat}
          className="bg-red-50 text-red-900 ring-red-600/10"
        />
      </div>

      <Suspense>
        <HideDoneToggle hideDone={hideDone} />
      </Suspense>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-700">
            {tasks.length === 0
              ? 'Belum ada tugas.'
              : 'Tidak ada tugas yang ditampilkan.'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {tasks.length === 0
              ? 'Tambahkan tugas pertamamu agar tidak lupa deadline.'
              : 'Coba matikan toggle "Sembunyikan tugas selesai".'}
          </p>
          {tasks.length === 0 ? (
            <Link href="/tasks/new" className={`${btnPrimary} mt-4 inline-flex`}>
              + Tambah Tugas
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="space-y-3">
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

function SummaryCard({
  label,
  value,
  className,
}: {
  label: string
  value: number
  className: string
}) {
  return (
    <div className={`rounded-2xl border border-slate-200 p-4 ring-1 ring-inset ${className}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  )
}
