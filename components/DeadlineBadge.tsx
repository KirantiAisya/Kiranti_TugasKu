import type { DeadlineStatus } from '@/lib/deadline'
import {
  AlertTriangleIcon,
  CheckIcon,
  ClockIcon,
  ShieldCheckIcon,
} from '@/components/Icons'

const styles: Record<DeadlineStatus, string> = {
  aman: 'kt-chip kt-chip-primary',
  mendekati_deadline: 'kt-chip kt-chip-danger',
  terlewat: 'kt-chip kt-chip-danger kt-chip-danger-strong',
  selesai: 'kt-chip kt-chip-success',
}

export const deadlineStatusLabels: Record<DeadlineStatus, string> = {
  aman: 'Aman',
  mendekati_deadline: 'Mendesak',
  terlewat: 'Terlewat',
  selesai: 'Selesai',
}

export function DeadlineIcon({
  status,
  className = 'h-4 w-4',
}: {
  status: DeadlineStatus
  className?: string
}) {
  if (status === 'selesai') return <CheckIcon className={className} />
  if (status === 'mendekati_deadline') return <ClockIcon className={className} />
  if (status === 'terlewat') return <AlertTriangleIcon className={className} />
  return <ShieldCheckIcon className={className} />
}

/**
 * Badge status deadline (FR-03): selalu memasangkan warna lembut, ikon,
 * dan label teks agar tidak bergantung pada warna saja serta terbaca jelas
 * di Light & Dark Mode.
 */
export function DeadlineBadge({ status }: { status: DeadlineStatus }) {
  return (
    <span className={styles[status]}>
      <DeadlineIcon status={status} />
      {deadlineStatusLabels[status]}
    </span>
  )
}
