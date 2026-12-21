import { z } from 'zod'

const optionalUrl = z
  .string()
  .trim()
  .max(2048, 'Link terlalu panjang')
  .optional()
  .refine(
    (value) => !value || /^https?:\/\//i.test(value),
    'Link pengumpulan harus diawali http:// atau https://'
  )

export const taskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Judul tugas wajib diisi')
      .max(200, 'Judul maksimal 200 karakter'),
    course_id: z.string().trim().optional(),
    course_name: z
      .string()
      .trim()
      .min(1, 'Mata kuliah wajib diisi')
      .max(150, 'Mata kuliah maksimal 150 karakter'),
    course_color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, 'Warna tidak valid')
      .optional(),
    category: z.enum(['mandiri', 'kelompok', 'projek']),
    notes: z.string().max(10000, 'Catatan terlalu panjang').optional(),
    submission_url: optionalUrl,
    given_at: z.string().min(1, 'Tanggal diberikan wajib diisi'),
    deadline_at: z.string().min(1, 'Tanggal deadline wajib diisi'),
  })
  .refine((data) => !data.deadline_at || data.deadline_at >= data.given_at, {
    message: 'Deadline tidak boleh lebih awal dari tanggal diberikan',
    path: ['deadline_at'],
  })

export type TaskFormValues = z.infer<typeof taskSchema>

/** Payload yang dikirim dari form ke server action (id = mode edit) */
export type TaskPayload = TaskFormValues & { id?: string }

export const subtaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Judul sub-tugas wajib diisi')
    .max(200, 'Judul sub-tugas maksimal 200 karakter'),
})

export type SubtaskFormValues = z.infer<typeof subtaskSchema>
