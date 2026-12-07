'use server'

import { revalidatePath } from 'next/cache'
import type { ZodError } from 'zod'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { taskSchema, type TaskPayload } from '@/lib/validation'
import { fromDatetimeLocal } from '@/lib/format'
import type { TaskStatus } from '@/lib/types'

export type ActionResult = { error: string } | null

async function requireUser(): Promise<{
  supabase: SupabaseClient | null
  error: string | null
}> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { supabase: null, error: 'Sesi berakhir. Silakan login kembali.' }
  }
  return { supabase, error: null }
}

function firstError(error: ZodError): string {
  const issue = error.issues[0]
  return issue ? `${issue.path.join('.')}: ${issue.message}` : 'Data tidak valid'
}

/** Tambah tugas baru (FR-04). */
export async function createTaskAction(payload: TaskPayload): Promise<ActionResult> {
  const parsed = taskSchema.safeParse(payload)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const data = parsed.data
  const { error } = await ctx.supabase.from('tasks').insert({
    title: data.title,
    course_name: data.course_name,
    category: data.category,
    notes: data.notes?.trim() ? data.notes.trim() : null,
    given_at: fromDatetimeLocal(data.given_at),
    deadline_at: fromDatetimeLocal(data.deadline_at),
  })

  if (error) return { error: `Gagal menyimpan tugas: ${error.message}` }

  revalidatePath('/dashboard')
  return null
}

/** Edit tugas (id wajib ada). */
export async function updateTaskAction(payload: TaskPayload & { id: string }): Promise<ActionResult> {
  const parsed = taskSchema.safeParse(payload)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const data = parsed.data
  const { error } = await ctx.supabase
    .from('tasks')
    .update({
      title: data.title,
      course_name: data.course_name,
      category: data.category,
      notes: data.notes?.trim() ? data.notes.trim() : null,
      given_at: fromDatetimeLocal(data.given_at),
      deadline_at: fromDatetimeLocal(data.deadline_at),
    })
    .eq('id', payload.id)

  if (error) return { error: `Gagal memperbarui tugas: ${error.message}` }

  revalidatePath('/dashboard')
  revalidatePath(`/tasks/${payload.id}`)
  return null
}

/** Hapus tugas (dengan konfirmasi di sisi client). */
export async function deleteTaskAction(id: string): Promise<ActionResult> {
  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const { error } = await ctx.supabase.from('tasks').delete().eq('id', id)
  if (error) return { error: `Gagal menghapus tugas: ${error.message}` }

  revalidatePath('/dashboard')
  return null
}

/** Ubah status tugas: belum_dikerjakan → dikerjakan → selesai (FR-06).
 *  Kolom started_at / completed_at diisi otomatis oleh trigger database. */
export async function setTaskStatusAction(
  id: string,
  status: TaskStatus
): Promise<ActionResult> {
  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const { error } = await ctx.supabase
    .from('tasks')
    .update({ status })
    .eq('id', id)

  if (error) return { error: `Gagal mengubah status: ${error.message}` }

  revalidatePath('/dashboard')
  revalidatePath(`/tasks/${id}`)
  return null
}

/** Simpan catatan progres (hanya saat status = dikerjakan). */
export async function updateProgressNoteAction(
  id: string,
  note: string
): Promise<ActionResult> {
  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const trimmed = note.trim()
  if (trimmed.length > 5000) return { error: 'Catatan progres maksimal 5000 karakter' }

  const { data: task, error: fetchError } = await ctx.supabase
    .from('tasks')
    .select('status')
    .eq('id', id)
    .single()

  if (fetchError || !task) return { error: 'Tugas tidak ditemukan.' }
  if (task.status !== 'dikerjakan') {
    return { error: 'Catatan progres hanya bisa diedit saat tugas berstatus dikerjakan.' }
  }

  const { error } = await ctx.supabase
    .from('tasks')
    .update({ progress_note: trimmed || null })
    .eq('id', id)

  if (error) return { error: `Gagal menyimpan catatan progres: ${error.message}` }

  revalidatePath(`/tasks/${id}`)
  revalidatePath('/dashboard')
  return null
}
