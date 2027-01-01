import { z } from 'zod'

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nama wajib diisi')
    .max(100, 'Nama maksimal 100 karakter'),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>
