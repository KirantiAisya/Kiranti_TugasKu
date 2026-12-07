import type { DeadlineStatus } from '@/lib/deadline'

export type TaskCategory = 'mandiri' | 'kelompok' | 'projek'
export type TaskStatus = 'belum_dikerjakan' | 'dikerjakan' | 'selesai'

/** Baris tabel public.tasks */
export interface Task {
  id: string
  user_id: string
  title: string
  course_name: string
  category: TaskCategory
  notes: string | null
  given_at: string
  deadline_at: string
  status: TaskStatus
  started_at: string | null
  progress_note: string | null
  completed_at: string | null
  last_viewed_at: string | null
  h2_notified_at: string | null
  created_at: string
  updated_at: string
}

/** Baris view public.tasks_with_status */
export interface TaskWithStatus extends Task {
  deadline_status: DeadlineStatus
}

/** Baris tabel public.profiles */
export interface Profile {
  id: string
  full_name: string | null
  email: string
  notify_enabled: boolean
  created_at: string
}
