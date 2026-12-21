import type { CSSProperties } from 'react'

/** Palet warna badge mata kuliah yang kontras di Light & Dark Mode. */
export const COURSE_COLORS = [
  '#60a5fa', // biru langit
  '#a78bfa', // ungu
  '#f472b6', // pink
  '#fb923c', // oranye
  '#22d3ee', // cyan
  '#4ade80', // hijau
  '#facc15', // kuning
  '#94a3b8', // perak
] as const

export const COURSE_COLOR_OPTIONS = [
  { value: '#60a5fa', label: 'Biru Langit' },
  { value: '#a78bfa', label: 'Ungu' },
  { value: '#f472b6', label: 'Pink' },
  { value: '#fb923c', label: 'Oranye' },
  { value: '#22d3ee', label: 'Cyan' },
  { value: '#4ade80', label: 'Hijau' },
  { value: '#facc15', label: 'Kuning' },
  { value: '#94a3b8', label: 'Perak' },
] as const

/** Warna palet lama (tema gelap) dipetakan ke versi yang nyaman di kedua tema. */
const LEGACY_COLOR_MAP: Record<string, string> = {
  '#2563eb': '#60a5fa',
  '#7c3aed': '#a78bfa',
  '#db2777': '#f472b6',
  '#ea580c': '#fb923c',
  '#0891b2': '#22d3ee',
  '#16a34a': '#4ade80',
  '#ca8a04': '#facc15',
  '#475569': '#94a3b8',
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/

/** Warna default yang stabil untuk mata kuliah lama (tanpa data warna). */
export function getCourseColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return COURSE_COLORS[Math.abs(hash) % COURSE_COLORS.length]
}

export function normalizeCourseColor(color?: string | null): string {
  if (!color || !HEX_RE.test(color)) return COURSE_COLORS[0]
  const lower = color.toLowerCase()
  return LEGACY_COLOR_MAP[lower] ?? lower
}

/**
 * Gaya inline badge mata kuliah: mengirim warna sebagai variabel CSS.
 * Kelas `.kt-chip-course` mencampur warna dengan surface/foreground sesuai tema
 * sehingga teks selalu kontras di Light maupun Dark Mode.
 */
export function courseBadgeStyle(color?: string | null): CSSProperties {
  const base = normalizeCourseColor(color)
  return { '--course-color': base } as CSSProperties
}
