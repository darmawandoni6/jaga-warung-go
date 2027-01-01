import { z } from 'zod'

export function createDebtPaymentFormSchema(maxAmount: number) {
  return z
    .object({
      amount: z
        .string()
        .trim()
        .min(1, 'Jumlah pembayaran wajib diisi')
        .regex(
          /^\d+(\.\d{1,2})?$/,
          'Jumlah pembayaran harus berupa angka valid',
        )
        .refine(
          (value) => Number(value) > 0,
          'Jumlah pembayaran harus lebih dari 0',
        ),
      metode: z.enum(['cash', 'qris']),
    })
    .superRefine((values, context) => {
      const amount = Number(values.amount)
      if (!Number.isFinite(amount)) return
      if (amount > maxAmount + 1e-6) {
        context.addIssue({
          code: 'custom',
          path: ['amount'],
          message: 'Jumlah pembayaran melebihi sisa kasbon',
        })
      }
      if (values.metode === 'qris' && !Number.isInteger(amount)) {
        context.addIssue({
          code: 'custom',
          path: ['amount'],
          message: 'Jumlah QRIS harus bilangan bulat',
        })
      }
    })
}

export type DebtPaymentFormValues = z.infer<
  ReturnType<typeof createDebtPaymentFormSchema>
>
