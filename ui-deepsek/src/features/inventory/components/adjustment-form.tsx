import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  adjustmentFormSchema,
  type AdjustmentFormValues,
} from '@/features/inventory/schemas/adjustment-form.schema'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { ProductRecord } from '@/types/catalog.types'
import type {
  AdjustmentMutationResult,
  AdjustmentStockInput,
} from '@/types/inventory.types'

interface AdjustmentFormProps {
  products: ProductRecord[]
  initialProductId: string
  onSubmit: (input: AdjustmentStockInput) => Promise<AdjustmentMutationResult>
  onSaved: (input: AdjustmentStockInput) => void
}

function getDefaultValues(productId = ''): AdjustmentFormValues {
  return {
    product_id: productId,
    jenis: 'masuk',
    jumlah: '',
    alasan: '',
  }
}

export function AdjustmentForm({
  products,
  initialProductId,
  onSubmit,
  onSaved,
}: AdjustmentFormProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const activeProducts = products.filter((product) => product.aktif)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentFormSchema),
    defaultValues: getDefaultValues(initialProductId),
  })

  const selectedProductId = watch('product_id')
  const jenis = watch('jenis')
  const jumlahValue = watch('jumlah')
  const selectedProduct =
    activeProducts.find((product) => product.id === selectedProductId) ?? null

  const quantity = /^\d+$/.test(jumlahValue.trim())
    ? Number(jumlahValue.trim())
    : null
  const estimatedStock =
    selectedProduct && quantity !== null
      ? jenis === 'masuk'
        ? selectedProduct.stok + quantity
        : selectedProduct.stok - quantity
      : null

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const input: AdjustmentStockInput = {
      product_id: values.product_id,
      jenis: values.jenis,
      jumlah: Number(values.jumlah),
      alasan: values.alasan.trim(),
    }
    const result = await onSubmit(input)

    if (!result.ok) {
      if (result.field) {
        setError(result.field, { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    const product = products.find((item) => item.id === input.product_id)
    toast({
      title: 'Penyesuaian stok berhasil disimpan',
      description: `${product?.name ?? 'Produk'}: stok ${formatNumber(result.adjustment.stok_awal)} menjadi ${formatNumber(result.adjustment.stok_akhir)} ${product?.satuan ?? ''}.`,
      variant: 'success',
    })
    reset(getDefaultValues(''))
    onSaved(input)
  })

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormField
        label="Product"
        htmlFor="adjustment-product"
        required
        error={errors.product_id?.message}
        hint={
          activeProducts.length === 0
            ? 'Tidak ada produk aktif. Aktifkan produk terlebih dahulu.'
            : 'Hanya produk aktif yang dapat disesuaikan stoknya.'
        }
      >
        <Select
          id="adjustment-product"
          aria-invalid={Boolean(errors.product_id)}
          disabled={activeProducts.length === 0 || isSubmitting}
          {...register('product_id')}
        >
          <option value="">Pilih produk</option>
          {activeProducts.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} — stok {formatNumber(product.stok)}{' '}
              {product.satuan}
            </option>
          ))}
        </Select>
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Adjustment Type"
          htmlFor="adjustment-jenis"
          required
          error={errors.jenis?.message}
        >
          <Select
            id="adjustment-jenis"
            aria-invalid={Boolean(errors.jenis)}
            disabled={isSubmitting}
            {...register('jenis')}
          >
            <option value="masuk">Masuk (+)</option>
            <option value="keluar">Keluar (-)</option>
          </Select>
        </FormField>

        <FormField
          label="Quantity"
          htmlFor="adjustment-jumlah"
          required
          error={errors.jumlah?.message}
        >
          <Input
            id="adjustment-jumlah"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="Contoh: 10"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.jumlah)}
            {...register('jumlah')}
          />
        </FormField>
      </div>

      <FormField
        label="Reason"
        htmlFor="adjustment-alasan"
        required
        error={errors.alasan?.message}
      >
        <Input
          id="adjustment-alasan"
          placeholder="Contoh: Restock supplier"
          maxLength={255}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.alasan)}
          {...register('alasan')}
        />
      </FormField>

      <div className="rounded-control border border-border bg-muted/40 p-4">
        {selectedProduct ? (
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Stock Estimate
            </p>
            <p className="text-sm text-foreground">
              Stok saat ini:{' '}
              <strong className="font-semibold">
                {formatNumber(selectedProduct.stok)} {selectedProduct.satuan}
              </strong>
            </p>
            {estimatedStock !== null ? (
              <p
                className={cn(
                  'text-sm',
                  estimatedStock < 0
                    ? 'font-medium text-destructive'
                    : 'text-foreground',
                )}
                role={estimatedStock < 0 ? 'alert' : undefined}
              >
                {estimatedStock < 0 ? (
                  'Stok tidak mencukupi'
                ) : (
                  <>
                    Estimasi stok setelah adjustment:{' '}
                    <strong className="font-semibold tabular-nums">
                      {formatNumber(estimatedStock)} {selectedProduct.satuan}
                    </strong>
                  </>
                )}
              </p>
            ) : (
              <p className="text-[13px] text-muted-foreground">
                Isi jumlah untuk melihat estimasi stok akhir.
              </p>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-muted-foreground">
            Pilih produk untuk melihat stok saat ini dan estimasi stok akhir.
          </p>
        )}
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting || activeProducts.length === 0}
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          {isSubmitting ? 'Menyimpan...' : 'Simpan Adjustment'}
        </Button>
      </div>
    </form>
  )
}
