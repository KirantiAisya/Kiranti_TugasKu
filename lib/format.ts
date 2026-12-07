import { formatInTimeZone } from 'date-fns-tz'
import type { TaskCategory, TaskStatus } from '@/lib/types'

export const TIMEZONE = 'Asia/Jakarta'

/** Format tampilan: dd/MM/yyyy HH:mm (contoh: 12/12/2026 23:59) */
export const formatWIB = (iso: string) =>
  formatInTimeZone(new Date(iso), TIMEZONE, 'dd/MM/yyyy HH:mm')

/** Ubah ISO UTC menjadi nilai input datetime-local (waktu WIB) */
export const toDatetimeLocal = (iso: string) =>
  formatInTimeZone(new Date(iso), TIMEZONE, "yyyy-MM-dd'T'HH:mm")

/**
 * Ubah nilai input datetime-local menjadi ISO UTC.
 * Input dianggap waktu WIB (Asia/Jakarta, UTC+7).
 */
export const fromDatetimeLocal = (local: string) =>
  new Date(`${local}:00+07:00`).toISOString()

export const categoryLabels: Record<TaskCategory, string> = {
  mandiri: 'Tugas Mandiri',
  kelompok: 'Tugas Kelompok',
  projek: 'Proyek',
}

export const statusLabels: Record<TaskStatus, string> = {
  belum_dikerjakan: 'Belum Dikerjakan',
  dikerjakan: 'Dikerjakan',
  selesai: 'Selesai',
}
