import { z } from 'zod'

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, 'Nomor telepon wajib diisi')
    .regex(/^\d+$/, 'Nomor telepon harus berupa angka')
    .min(9, 'Nomor telepon minimal 9 digit')
    .max(15, 'Nomor telepon maksimal 15 digit'),
  password: z.string().trim().min(1, 'Password wajib diisi'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
