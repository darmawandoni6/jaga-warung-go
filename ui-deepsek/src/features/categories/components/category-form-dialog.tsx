import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  categoryFormSchema,
  type CategoryFormValues,
} from '@/features/categories/schemas/category-form.schema'
import { useToast } from '@/hooks/use-toast'
import type {
  CategoryInput,
  CategoryWithCount,
  MutationResult,
} from '@/types/catalog.types'

interface CategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: CategoryWithCount | null
  onSubmit: (
    input: CategoryInput,
    categoryId?: string,
  ) => Promise<MutationResult>
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSubmit,
}: CategoryFormDialogProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const isEdit = Boolean(category)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: category?.name ?? '' },
  })

  useEffect(() => {
    if (open) {
      reset({ name: category?.name ?? '' })
      setFormError(null)
    }
  }, [open, category, reset])

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const result = await onSubmit(
      { name: values.name.trim() },
      category?.id,
    )

    if (!result.ok) {
      if (result.field === 'name') {
        setError('name', { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    toast({
      title: isEdit
        ? 'Kategori berhasil diperbarui'
        : 'Kategori berhasil ditambahkan',
      description: 'Perubahan tersimpan pada data dummy lokal.',
      variant: 'success',
    })
    reset({ name: '' })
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
      title={isEdit ? 'Edit Category' : 'Add Category'}
      description={
        isEdit
          ? 'Perbarui nama kategori yang dipilih.'
          : 'Tambahkan kategori baru untuk produk.'
      }
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit" form="category-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            {isSubmitting
              ? 'Menyimpan...'
              : isEdit
                ? 'Save Changes'
                : 'Add Category'}
          </Button>
        </>
      }
    >
      <form
        id="category-form"
        onSubmit={submit}
        className="space-y-4"
        noValidate
      >
        <FormField
          label="Category Name"
          htmlFor="category-name"
          required
          error={errors.name?.message}
        >
          <Input
            id="category-name"
            placeholder="Contoh: Sembako"
            autoFocus
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
        </FormField>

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
