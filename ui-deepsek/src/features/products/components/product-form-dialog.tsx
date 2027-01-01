import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  createProductFormSchema,
  updateProductFormSchema,
  type ProductFormValues,
} from '@/features/products/schemas/product-form.schema'
import { useToast } from '@/hooks/use-toast'
import type {
  CategoryRecord,
  MutationResult,
  ProductInput,
  ProductRecord,
} from '@/types/catalog.types'

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: ProductRecord | null
  categories: CategoryRecord[]
  onSubmit: (input: ProductInput, productId?: string) => Promise<MutationResult>
}

function getDefaultValues(
  product: ProductRecord | null,
): ProductFormValues {
  if (!product) {
    return {
      name: '',
      barcode: '',
      image_url: '',
      category_id: '',
      harga_modal: '',
      harga_jual: '',
      stok: '',
      stok_minimum: '',
      satuan: '',
      aktif: true,
    }
  }
  return {
    name: product.name,
    barcode: product.barcode,
    image_url: product.image_url,
    category_id: product.category_id,
    harga_modal: String(product.harga_modal),
    harga_jual: String(product.harga_jual),
    stok: String(product.stok),
    stok_minimum: String(product.stok_minimum),
    satuan: product.satuan,
    aktif: product.aktif,
  }
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  categories,
  onSubmit,
}: ProductFormDialogProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const isEdit = Boolean(product)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(
      isEdit ? updateProductFormSchema : createProductFormSchema,
    ),
    defaultValues: getDefaultValues(product),
  })

  useEffect(() => {
    if (open) {
      reset(getDefaultValues(product))
      setFormError(null)
    }
  }, [open, product, reset])

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const result = await onSubmit(
      {
        name: values.name.trim(),
        barcode: values.barcode.trim(),
        image_url: values.image_url.trim(),
        category_id: values.category_id,
        harga_modal: Number(values.harga_modal),
        harga_jual: Number(values.harga_jual),
        stok: Number(values.stok),
        stok_minimum: Number(values.stok_minimum),
        satuan: values.satuan.trim(),
        aktif: values.aktif,
      },
      product?.id,
    )

    if (!result.ok) {
      if (result.field) {
        setError(result.field, { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    toast({
      title: isEdit ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan',
      description: 'Perubahan tersimpan pada data dummy lokal.',
      variant: 'success',
    })
    reset(getDefaultValues(null))
    onOpenChange(false)
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSubmitting) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={isEdit ? 'Edit Product' : 'Add Product'}
      description={
        isEdit
          ? 'Perbarui data produk. Semua field yang dapat diedit akan diganti.'
          : 'Tambahkan produk baru ke data dummy lokal.'
      }
      className="max-w-2xl"
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit" form="product-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            {isSubmitting
              ? 'Menyimpan...'
              : isEdit
                ? 'Save Changes'
                : 'Add Product'}
          </Button>
        </>
      }
    >
      <form
        id="product-form"
        onSubmit={submit}
        className="space-y-4"
        noValidate
      >
        <FormField
          label="Product Name"
          htmlFor="product-name"
          required
          error={errors.name?.message}
        >
          <Input
            id="product-name"
            placeholder="Contoh: Beras Premium 5kg"
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Barcode"
            htmlFor="product-barcode"
            required
            error={errors.barcode?.message}
          >
            <Input
              id="product-barcode"
              placeholder="899xxxxxxxxxx"
              aria-invalid={Boolean(errors.barcode)}
              {...register('barcode')}
            />
          </FormField>

          <FormField
            label="Category"
            htmlFor="product-category"
            required
            error={errors.category_id?.message}
            hint={
              categories.length === 0
                ? 'Belum ada kategori. Tambahkan kategori terlebih dahulu.'
                : undefined
            }
          >
            <Select
              id="product-category"
              aria-invalid={Boolean(errors.category_id)}
              {...register('category_id')}
            >
              <option value="">Pilih kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField
          label="Image URL"
          htmlFor="product-image-url"
          error={errors.image_url?.message}
          hint="Opsional. Kosongkan untuk memakai placeholder. Tidak ada upload file."
        >
          <Input
            id="product-image-url"
            type="url"
            placeholder="https://..."
            aria-invalid={Boolean(errors.image_url)}
            {...register('image_url')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Cost Price"
            htmlFor="product-harga-modal"
            required
            error={errors.harga_modal?.message}
          >
            <Input
              id="product-harga-modal"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              aria-invalid={Boolean(errors.harga_modal)}
              {...register('harga_modal')}
            />
          </FormField>

          <FormField
            label="Selling Price"
            htmlFor="product-harga-jual"
            required
            error={errors.harga_jual?.message}
          >
            <Input
              id="product-harga-jual"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              aria-invalid={Boolean(errors.harga_jual)}
              {...register('harga_jual')}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label={isEdit ? 'Current Stock' : 'Initial Stock'}
            htmlFor="product-stok"
            required
            error={errors.stok?.message}
          >
            <Input
              id="product-stok"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              aria-invalid={Boolean(errors.stok)}
              {...register('stok')}
            />
          </FormField>

          <FormField
            label="Minimum Stock"
            htmlFor="product-stok-minimum"
            required
            error={errors.stok_minimum?.message}
          >
            <Input
              id="product-stok-minimum"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              aria-invalid={Boolean(errors.stok_minimum)}
              {...register('stok_minimum')}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <FormField
            label="Unit"
            htmlFor="product-satuan"
            required={isEdit}
            error={errors.satuan?.message}
            hint={!isEdit ? 'Opsional, maksimal 20 karakter.' : undefined}
          >
            <Input
              id="product-satuan"
              placeholder="pcs / kg / dus"
              aria-invalid={Boolean(errors.satuan)}
              {...register('satuan')}
            />
          </FormField>

          <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-control border border-border bg-card px-3 text-sm text-foreground">
            <Checkbox {...register('aktif')} />
            <span>Active product</span>
          </label>
        </div>

        {formError ? (
          <p
            role="alert"
            className="rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
          >
            {formError}
          </p>
        ) : null}
      </form>
    </Dialog>
  )
}
