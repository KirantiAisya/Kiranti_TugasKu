import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { formatWIB } from '@/lib/format'
import { NEAR_DEADLINE_HOURS } from '@/lib/deadline'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

type TaskRow = {
  id: string
  title: string
  course_name: string
  deadline_at: string
  user_id: string
}

type ProfileRow = {
  id: string
  email: string
  full_name: string | null
}

/**
 * Job notifikasi H-2 (FR-07).
 * Dipanggil Vercel Cron tiap jam dengan header:
 *   Authorization: Bearer $CRON_SECRET
 * Memakai service role key (server only) + Resend untuk mengirim email.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  const secret = process.env.CRON_SECRET

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const resendApiKey = process.env.RESEND_API_KEY

  if (!url || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi' },
      { status: 503 }
    )
  }

  if (!resendApiKey) {
    return NextResponse.json(
      { error: 'RESEND_API_KEY belum dikonfigurasi' },
      { status: 503 }
    )
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const now = new Date()
  const inHours = new Date(now.getTime() + NEAR_DEADLINE_HOURS * 60 * 60 * 1000)

  // Tugas yang belum selesai, belum dinotifikasi, dan deadline tinggal H-2.
  const { data: tasks, error: tasksError } = await admin
    .from('tasks')
    .select('id, title, course_name, deadline_at, user_id')
    .neq('status', 'selesai')
    .is('h2_notified_at', null)
    .gt('deadline_at', now.toISOString())
    .lte('deadline_at', inHours.toISOString())

  if (tasksError) {
    return NextResponse.json(
      { error: `Gagal mengambil tugas: ${tasksError.message}` },
      { status: 500 }
    )
  }

  if (!tasks || tasks.length === 0) {
    return NextResponse.json({ sent: 0, checked: 0 })
  }

  const userIds = [...new Set(tasks.map((t) => t.user_id))]

  const { data: profiles, error: profilesError } = await admin
    .from('profiles')
    .select('id, email, full_name')
    .in('id', userIds)
    .eq('notify_enabled', true)

  if (profilesError) {
    return NextResponse.json(
      { error: `Gagal mengambil profil: ${profilesError.message}` },
      { status: 500 }
    )
  }

  const profileById = new Map<string, ProfileRow>(
    (profiles ?? []).map((p) => [p.id, p])
  )

  const resend = new Resend(resendApiKey)
  const fromAddress = process.env.RESEND_FROM ?? 'TugasKu <onboarding@resend.dev>'

  let sent = 0
  let failed = 0

  for (const task of tasks as TaskRow[]) {
    const profile = profileById.get(task.user_id)
    if (!profile) continue

    const { error: sendError } = await resend.emails.send({
      from: fromAddress,
      to: profile.email,
      subject: `[TugasKu] H-${NEAR_DEADLINE_HOURS / 24}: "${task.title}" segera jatuh tempo`,
      html: emailHtml(task, profile),
    })

    if (sendError) {
      failed += 1
      continue
    }

    // Penanda agar tidak dikirim berulang. Reset otomatis oleh trigger
    // bila deadline tugas diubah.
    const { error: updateError } = await admin
      .from('tasks')
      .update({ h2_notified_at: new Date().toISOString() })
      .eq('id', task.id)

    if (!updateError) sent += 1
    else failed += 1
  }

  return NextResponse.json({
    checked: tasks.length,
    sent,
    failed,
  })
}

function emailHtml(task: TaskRow, profile: ProfileRow): string {
  const deadline = formatWIB(task.deadline_at)
  const name = profile.full_name ? `Halo ${profile.full_name},` : 'Halo,'

  return `
<!doctype html>
<html>
  <body style="font-family: Arial, Helvetica, sans-serif; color: #0f172a; line-height: 1.6;">
    <p>${name}</p>
    <p>
      Tugas kuliahmu berikut ini akan jatuh tempo dalam
      <strong>${NEAR_DEADLINE_HOURS} jam</strong> ke depan:
    </p>
    <div style="background:#f1f5f9;border-radius:12px;padding:16px;margin:16px 0;">
      <p style="margin:0 0 4px;"><strong>${escapeHtml(task.title)}</strong></p>
      <p style="margin:0 0 4px;color:#334155;">Mata kuliah: ${escapeHtml(task.course_name)}</p>
      <p style="margin:0;color:#b91c1c;"><strong>Deadline: ${deadline} WIB</strong></p>
    </div>
    <p>Jangan lupa untuk menyelesaikannya tepat waktu. Semangat!</p>
    <p style="color:#64748b;font-size:13px;">— TugasKu</p>
  </body>
</html>`.trim()
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
