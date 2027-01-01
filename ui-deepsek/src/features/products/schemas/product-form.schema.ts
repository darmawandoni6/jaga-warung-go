import { z } from 'zod'

function wholeNumberField(label: string, allowZero: boolean) {
  return z
    .string()
    .trim()
    .min(1, `${label} wajib diisi`)
    .regex(/^\d+$/, `${label} harus berupa angka bulat`)
    .refine(
      (value) => allowZero || Number(value) > 0,
      `${label} harus lebih dari 0`,
    )
}

function buildProductFormSchema(mode: 'create' | 'update') {
  const isCreate = mode === 'create'

  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, 'Nama produk wajib diisi')
        .max(200, 'Nama produk maksimal 200 karakter'),
      barcode: z
        .string()
        .trim()
        .min(1, 'Barcode wajib diisi')
        .max(64, 'Barcode maksimal 64 karakter'),
      image_url: z
        .string()
        .trim()
        .max(500, 'URL gambar maksimal 500 karakter')
        .refine((value) => {
          if (!value) return true
          try {
            const url = new URL(value)
            return url.protocol === 'http:' || url.protocol === 'https:'
          } catch {
            return false
          }
        }, 'URL gambar tidak valid'),
      category_id: z.string().min(1, 'Kategori wajib dipilih'),
      harga_modal: wholeNumberField('Harga modal', !isCreate),
      harga_jual: wholeNumberField('Harga jual', false),
      stok: wholeNumberField('Stok', !isCreate),
      stok_minimum: wholeNumberField('Stok minimum', !isCreate),
      satuan: isCreate
        ? z.string().trim().max(20, 'Satuan maksimal 20 karakter')
        : z
            .string()
            .trim()
            .min(1, 'Satuan wajib diisi')
            .max(20, 'Satuan maksimal 20 karakter'),
      aktif: z.boolean(),
    })
    .superRefine((values, context) => {
      if (
        !/^\d+$/.test(values.harga_modal) ||
        !/^\d+$/.test(values.harga_jual)
      ) {
        return
      }
      if (Number(values.harga_jual) <= Number(values.harga_modal)) {
        context.addIssue({
          code: 'custom',
          path: ['harga_jual'],
          message: 'Harga jual harus lebih besar dari harga modal',
        })
      }
    })
}

export const createProductFormSchema = buildProductFormSchema('create')
export const updateProductFormSchema = buildProductFormSchema('update')

export type ProductFormValues = z.infer<typeof updateProductFormSchema>
