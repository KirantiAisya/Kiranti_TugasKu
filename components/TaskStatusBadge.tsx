import type { TaskStatus } from '@/lib/types'
import { statusLabels } from '@/lib/format'
import { CheckIcon, CircleIcon, ClockIcon } from '@/components/Icons'

const styles: Record<TaskStatus, string> = {
  belum_dikerjakan: 'kt-chip kt-chip-neutral',
  dikerjakan: 'kt-chip kt-chip-process',
  selesai: 'kt-chip kt-chip-success',
}

/** Chip status pengerjaan: warna lembut + ikon + label teks yang jelas. */
export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={styles[status]}>
      {status === 'selesai' ? (
        <CheckIcon className="h-4 w-4" />
      ) : status === 'dikerjakan' ? (
        <ClockIcon className="h-4 w-4" />
      ) : (
        <CircleIcon className="h-4 w-4" />
      )}
      {statusLabels[status]}
    </span>
  )
}
