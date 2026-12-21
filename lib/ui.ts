import type { TaskCategory, TaskStatus } from '@/lib/types'

/** Kelas bersama KalaTugas agar tampilan konsisten di Light & Dark Mode. */

export const inputClass = 'kt-input'

export const labelClass = 'kt-label'

export const btnPrimary = 'kt-btn kt-btn-primary'

export const btnSecondary = 'kt-btn kt-btn-secondary'

export const btnGhost = 'kt-btn kt-btn-ghost'

export const btnDanger = 'kt-btn kt-btn-danger'

export const cardClass = 'kt-card'

export const cardElevatedClass = 'kt-card kt-card-elevated kt-card-hover'

export const cardAccentClass = 'kt-card kt-card-active'

export const chipClass = 'kt-chip'

export const chipActiveClass = 'kt-chip kt-chip-primary'

/** Warna chip status pengerjaan tugas yang kontras di kedua tema. */
export const taskStatusChipClass: Record<TaskStatus, string> = {
  belum_dikerjakan: 'kt-chip kt-chip-neutral',
  dikerjakan: 'kt-chip kt-chip-process',
  selesai: 'kt-chip kt-chip-success',
}

/**
 * Jenis tugas memakai pill: netral (mandiri), Sky (kelompok),
 * dan Berry (projek — label bonus/spesial).
 */
export const categoryChipClass: Record<TaskCategory, string> = {
  mandiri: 'kt-chip kt-chip-neutral',
  kelompok: 'kt-chip kt-chip-primary',
  projek: 'kt-chip kt-chip-berry',
}
