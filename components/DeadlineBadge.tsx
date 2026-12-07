import type { DeadlineStatus } from '@/lib/deadline'

const styles: Record<DeadlineStatus, string> = {
  aman: 'bg-green-100 text-green-800 ring-green-600/20',
  mendekati_deadline: 'bg-amber-100 text-amber-900 ring-amber-600/20',
  terlewat: 'bg-red-100 text-red-800 ring-red-600/20',
  selesai: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

const labels: Record<DeadlineStatus, string> = {
  aman: 'Aman',
  mendekati_deadline: 'Mendekati Deadline',
  terlewat: 'Terlewat',
  selesai: 'Selesai',
}

/**
 * Badge status deadline (FR-03).
 * Selalu menampilkan teks status — bukan hanya warna — agar tetap
 * dapat diakses oleh pengguna dengan buta warna.
 */
export function DeadlineBadge({ status }: { status: DeadlineStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  )
}
