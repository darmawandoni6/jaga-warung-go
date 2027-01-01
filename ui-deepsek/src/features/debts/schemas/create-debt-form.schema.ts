import { z } from 'zod'

function isValidDateInput(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export const createDebtFormSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(1, 'Nama pelanggan wajib diisi')
    .max(200, 'Nama pelanggan maksimal 200 karakter'),
  customer_phone: z
    .string()
    .trim()
    .min(1, 'Telepon pelanggan wajib diisi')
    .max(20, 'Telepon pelanggan maksimal 20 karakter'),
  amount: z
    .string()
    .trim()
    .min(1, 'Jumlah kasbon wajib diisi')
    .regex(/^\d+$/, 'Jumlah kasbon harus berupa angka bulat')
    .refine((value) => Number(value) > 0, 'Jumlah kasbon harus lebih dari 0'),
  due_date: z
    .string()
    .trim()
    .min(1, 'Tanggal target lunas wajib diisi')
    .refine(isValidDateInput, 'Tanggal target lunas tidak valid'),
  reason: z
    .string()
    .trim()
    .max(255, 'Alasan maksimal 255 karakter'),
})

export type CreateDebtFormValues = z.infer<typeof createDebtFormSchema>
