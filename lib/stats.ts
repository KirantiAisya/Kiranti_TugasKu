import { formatInTimeZone } from 'date-fns-tz'
import { TIMEZONE } from '@/lib/format'

/** Kunci tanggal WIB (yyyy-MM-dd) dari timestamp ISO. */
export function wibDateKey(iso: string): string {
  return formatInTimeZone(new Date(iso), TIMEZONE, 'yyyy-MM-dd')
}

/**
 * Ubah kunci tanggal WIB menjadi Date lokal (tengah malam) untuk aritmetika
 * kalender. Aman dipakai di server maupun browser karena hanya tanggal yang
 * dibandingkan.
 */
export function parseWibDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

/** Tanggal hari ini menurut WIB sebagai Date lokal (tengah malam). */
export function wibToday(now = new Date()): Date {
  return parseWibDateKey(formatInTimeZone(now, TIMEZONE, 'yyyy-MM-dd'))
}
