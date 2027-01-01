import { z } from 'zod'

export function isValidLogoUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export const storeSettingsFormSchema = z.object({
  store_name: z
    .string()
    .trim()
    .min(1, 'Nama toko wajib diisi')
    .max(100, 'Nama toko maksimal 100 karakter'),
  store_address: z.string().trim(),
  store_phone: z
    .string()
    .trim()
    .max(15, 'Telepon toko maksimal 15 karakter'),
  store_logo: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || isValidLogoUrl(value),
      'URL logo tidak valid (gunakan http:// atau https://)',
    ),
})

export type StoreSettingsFormValues = z.infer<typeof storeSettingsFormSchema>
