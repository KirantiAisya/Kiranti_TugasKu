import { z } from 'zod'

export const taskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Judul tugas wajib diisi')
      .max(200, 'Judul maksimal 200 karakter'),
    course_name: z
      .string()
      .trim()
      .min(1, 'Mata kuliah wajib diisi')
      .max(150, 'Mata kuliah maksimal 150 karakter'),
    category: z.enum(['mandiri', 'kelompok', 'projek']),
    notes: z.string().max(10000, 'Catatan terlalu panjang').optional(),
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
