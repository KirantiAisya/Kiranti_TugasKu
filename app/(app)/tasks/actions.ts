'use server'

import { revalidatePath } from 'next/cache'
import type { ZodError } from 'zod'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { subtaskSchema, taskSchema, type TaskPayload } from '@/lib/validation'
import { fromDatetimeLocal } from '@/lib/format'
import { normalizeCourseColor } from '@/lib/course'
import type { TaskStatus } from '@/lib/types'

export type ActionResult = { error: string } | null

async function requireUser(): Promise<{
  supabase: SupabaseClient | null
  userId: string | null
  error: string | null
}> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return {
      supabase: null,
      userId: null,
      error: 'Sesi berakhir. Silakan login kembali.',
    }
  }
  return { supabase, userId: user.id, error: null }
}

function firstError(error: ZodError): string {
  const issue = error.issues[0]
  return issue ? `${issue.path.join('.')}: ${issue.message}` : 'Data tidak valid'
}

type ResolvedCourse = { id: string; name: string; color: string }

/**
 * Tentukan mata kuliah untuk tugas:
 * - course_id terisi  → pakai mata kuliah yang sudah ada (milik user).
 * - course_id kosong  → buat / perbarui mata kuliah berdasarkan nama + warna.
 */
async function resolveCourse(
  supabase: SupabaseClient,
  userId: string,
  input: { course_id?: string; course_name: string; course_color?: string }
): Promise<{ course: ResolvedCourse } | { error: string }> {
  const courseId = input.course_id?.trim()

  if (courseId) {
    const { data, error } = await supabase
      .from('courses')
      .select('id, name, color')
      .eq('id', courseId)
      .maybeSingle()

    if (error) return { error: `Gagal memuat mata kuliah: ${error.message}` }
    if (!data) return { error: 'Mata kuliah tidak ditemukan.' }
    return { course: data as ResolvedCourse }
  }

  const name = input.course_name.trim()
  const color = normalizeCourseColor(input.course_color)

  const { data, error } = await supabase
    .from('courses')
    .upsert(
      { user_id: userId, name, color },
      { onConflict: 'user_id,name' }
    )
    .select('id, name, color')
    .single()

  if (error) return { error: `Gagal menyimpan mata kuliah: ${error.message}` }
  return { course: data as ResolvedCourse }
}

function revalidateTaskPaths(taskId?: string) {
  revalidatePath('/dashboard')
  revalidatePath('/statistics')
  if (taskId) {
    revalidatePath(`/tasks/${taskId}`)
    revalidatePath(`/tasks/${taskId}/edit`)
  }
}

/** Tambah tugas baru (FR-04). */
export async function createTaskAction(payload: TaskPayload): Promise<ActionResult> {
  const parsed = taskSchema.safeParse(payload)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const ctx = await requireUser()
  if (!ctx.supabase || !ctx.userId) {
    return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }
  }

  const data = parsed.data
  const courseResult = await resolveCourse(ctx.supabase, ctx.userId, {
    course_id: data.course_id,
    course_name: data.course_name,
    course_color: data.course_color,
  })
  if ('error' in courseResult) return { error: courseResult.error }

  const { error } = await ctx.supabase.from('tasks').insert({
    title: data.title,
    course_id: courseResult.course.id,
    course_name: courseResult.course.name,
    category: data.category,
    notes: data.notes?.trim() ? data.notes.trim() : null,
    submission_url: data.submission_url ? data.submission_url : null,
    given_at: fromDatetimeLocal(data.given_at),
    deadline_at: fromDatetimeLocal(data.deadline_at),
  })

  if (error) return { error: `Gagal menyimpan tugas: ${error.message}` }

  revalidateTaskPaths()
  return null
}

/** Edit tugas (id wajib ada). */
export async function updateTaskAction(payload: TaskPayload & { id: string }): Promise<ActionResult> {
  const parsed = taskSchema.safeParse(payload)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const ctx = await requireUser()
  if (!ctx.supabase || !ctx.userId) {
    return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }
  }

  const data = parsed.data
  const courseResult = await resolveCourse(ctx.supabase, ctx.userId, {
    course_id: data.course_id,
    course_name: data.course_name,
    course_color: data.course_color,
  })
  if ('error' in courseResult) return { error: courseResult.error }

  const { error } = await ctx.supabase
    .from('tasks')
    .update({
      title: data.title,
      course_id: courseResult.course.id,
      course_name: courseResult.course.name,
      category: data.category,
      notes: data.notes?.trim() ? data.notes.trim() : null,
      submission_url: data.submission_url ? data.submission_url : null,
      given_at: fromDatetimeLocal(data.given_at),
      deadline_at: fromDatetimeLocal(data.deadline_at),
    })
    .eq('id', payload.id)

  if (error) return { error: `Gagal memperbarui tugas: ${error.message}` }

  revalidateTaskPaths(payload.id)
  return null
}

/** Hapus tugas (dengan konfirmasi di sisi client). */
export async function deleteTaskAction(id: string): Promise<ActionResult> {
  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const { error } = await ctx.supabase.from('tasks').delete().eq('id', id)
  if (error) return { error: `Gagal menghapus tugas: ${error.message}` }

  revalidateTaskPaths()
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

  revalidateTaskPaths(id)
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

  revalidateTaskPaths(id)
  return null
}

/** Tambah sub-tugas pada sebuah tugas. */
export async function addSubtaskAction(
  taskId: string,
  title: string
): Promise<ActionResult> {
  const parsed = subtaskSchema.safeParse({ title })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Data tidak valid' }
  }

  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const { data: task, error: taskError } = await ctx.supabase
    .from('tasks')
    .select('id')
    .eq('id', taskId)
    .maybeSingle()

  if (taskError) return { error: `Gagal memeriksa tugas: ${taskError.message}` }
  if (!task) return { error: 'Tugas tidak ditemukan.' }

  const { data: last, error: positionError } = await ctx.supabase
    .from('subtasks')
    .select('position')
    .eq('task_id', taskId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (positionError) {
    return { error: `Gagal memuat sub-tugas: ${positionError.message}` }
  }

  const position = (last?.position ?? -1) + 1

  const { error } = await ctx.supabase.from('subtasks').insert({
    task_id: taskId,
    title: parsed.data.title,
    position,
  })

  if (error) return { error: `Gagal menambah sub-tugas: ${error.message}` }

  revalidateTaskPaths(taskId)
  return null
}

/** Centang / batalkan sub-tugas. */
export async function toggleSubtaskAction(
  subtaskId: string,
  isCompleted: boolean
): Promise<ActionResult> {
  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const { data, error } = await ctx.supabase
    .from('subtasks')
    .update({ is_completed: isCompleted })
    .eq('id', subtaskId)
    .select('task_id')
    .maybeSingle()

  if (error) return { error: `Gagal mengubah sub-tugas: ${error.message}` }
  if (!data) return { error: 'Sub-tugas tidak ditemukan.' }

  revalidateTaskPaths(data.task_id as string)
  return null
}

/** Hapus sub-tugas. */
export async function deleteSubtaskAction(subtaskId: string): Promise<ActionResult> {
  const ctx = await requireUser()
  if (!ctx.supabase) return { error: ctx.error ?? 'Sesi berakhir. Silakan login kembali.' }

  const { data, error } = await ctx.supabase
    .from('subtasks')
    .delete()
    .eq('id', subtaskId)
    .select('task_id')
    .maybeSingle()

  if (error) return { error: `Gagal menghapus sub-tugas: ${error.message}` }
  if (!data) return { error: 'Sub-tugas tidak ditemukan.' }

  revalidateTaskPaths(data.task_id as string)
  return null
}
