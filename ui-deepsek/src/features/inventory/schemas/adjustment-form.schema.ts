import { z } from 'zod'

export const adjustmentFormSchema = z.object({
  product_id: z.string().min(1, 'Produk wajib dipilih'),
  jenis: z.enum(['masuk', 'keluar']),
  jumlah: z
    .string()
    .trim()
    .min(1, 'Jumlah wajib diisi')
    .regex(/^\d+$/, 'Jumlah harus berupa angka bulat')
    .refine((value) => Number(value) > 0, 'Jumlah harus lebih dari 0'),
  alasan: z
    .string()
    .trim()
    .min(1, 'Alasan wajib diisi')
    .max(255, 'Alasan maksimal 255 karakter'),
})

export type AdjustmentFormValues = z.infer<typeof adjustmentFormSchema>
