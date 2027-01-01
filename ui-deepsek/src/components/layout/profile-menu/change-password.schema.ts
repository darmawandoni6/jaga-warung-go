import { z } from 'zod'

export const changePasswordSchema = z
  .object({
    old_password: z
      .string()
      .trim()
      .min(1, 'Password lama wajib diisi')
      .max(72, 'Password maksimal 72 karakter'),
    new_password: z
      .string()
      .trim()
      .min(1, 'Password baru wajib diisi')
      .max(72, 'Password maksimal 72 karakter'),
    confirm_password: z
      .string()
      .trim()
      .min(1, 'Konfirmasi password wajib diisi'),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirm_password'],
  })

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>
