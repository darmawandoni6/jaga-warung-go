import { z } from 'zod'

export function createCheckoutFormSchema(total: number) {
  return z
    .object({
      customer_name: z
        .string()
        .trim()
        .max(200, 'Nama pelanggan maksimal 200 karakter'),
      customer_phone: z
        .string()
        .trim()
        .max(20, 'Nomor telepon pelanggan maksimal 20 karakter'),
      metode: z.enum(['cash', 'qris']),
      cash_amount: z.string().trim(),
    })
    .superRefine((values, context) => {
      if (values.metode === 'qris') {
        if (!Number.isInteger(total)) {
          context.addIssue({
            code: 'custom',
            path: ['metode'],
            message: 'Total QRIS harus bilangan bulat',
          })
        }
        return
      }

      if (!/^\d+$/.test(values.cash_amount)) {
        context.addIssue({
          code: 'custom',
          path: ['cash_amount'],
          message: 'Nominal tunai wajib berupa angka bulat',
        })
        return
      }
      if (Number(values.cash_amount) < total) {
        context.addIssue({
          code: 'custom',
          path: ['cash_amount'],
          message: 'Nominal tunai kurang dari total order',
        })
      }
    })
}

export type CheckoutFormValues = z.infer<
  ReturnType<typeof createCheckoutFormSchema>
>
