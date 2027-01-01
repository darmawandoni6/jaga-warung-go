import { Plus } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Button } from '@/components/ui/button'
import { CategoriesSkeleton } from '@/features/categories/components/categories-skeleton'
import { CategoryFormDialog } from '@/features/categories/components/category-form-dialog'
import { CategoryTable } from '@/features/categories/components/category-table'
import { useCategoriesPage } from '@/features/categories/hooks/use-categories-page'
import { useToast } from '@/hooks/use-toast'
import type { CategoryWithCount } from '@/types/catalog.types'

export function CategoriesPage() {
  const { toast } = useToast()
  const { data, isLoading, error, retry, saveCategory, deleteCategory } =
    useCategoriesPage()

  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<CategoryWithCount | null>(null)
  const [deletingCategory, setDeletingCategory] =
    useState<CategoryWithCount | null>(null)
  const [deletePending, setDeletePending] = useState(false)

  const openCreate = () => {
    setEditingCategory(null)
    setFormOpen(true)
  }

  const openEdit = (category: CategoryWithCount) => {
    setEditingCategory(category)
    setFormOpen(true)
  }

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open)
    if (!open) setEditingCategory(null)
  }

  const handleDeleteConfirm = async () => {
    if (
      !deletingCategory ||
      deletePending ||
      deletingCategory.product_count > 0
    ) {
      return
    }
    const target = deletingCategory
    setDeletePending(true)
    try {
      const result = await deleteCategory(target.id)
      if (!result.ok) {
        toast({
          title: 'Gagal menghapus kategori',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: 'Kategori berhasil dihapus',
        description: `${target.name} telah dihapus dari data dummy lokal.`,
        variant: 'success',
      })
      setDeletingCategory(null)
    } finally {
      setDeletePending(false)
    }
  }

  const handleDeleteDialogChange = (open: boolean) => {
    if (!open && deletePending) return
    if (!open) setDeletingCategory(null)
  }

  const deletingUsed = (deletingCategory?.product_count ?? 0) > 0

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Categories"
        description="Kelola kategori produk toko."
        actions={
          <Button size="sm" disabled={isLoading} onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Category
          </Button>
        }
      />

      {isLoading ? <CategoriesSkeleton /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <CategoryTable
          categories={data.categories}
          onEdit={openEdit}
          onDeleteRequest={setDeletingCategory}
          onAdd={openCreate}
        />
      ) : null}

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        category={editingCategory}
        onSubmit={saveCategory}
      />

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        onOpenChange={handleDeleteDialogChange}
        title={
          deletingUsed
            ? 'Kategori masih digunakan'
            : 'Hapus kategori?'
        }
        description={
          deletingUsed
            ? `Kategori ${deletingCategory?.name ?? ''} masih digunakan oleh ${deletingCategory?.product_count ?? 0} produk. Pindahkan produk ke kategori lain sebelum menghapus kategori ini.`
            : `Kategori ${deletingCategory?.name ?? ''} akan dihapus dari data dummy lokal.`
        }
        confirmLabel={
          deletingUsed
            ? 'Tidak dapat dihapus'
            : deletePending
              ? 'Memproses...'
              : 'Hapus'
        }
        cancelLabel={deletingUsed ? 'Tutup' : 'Batal'}
        destructive={!deletingUsed}
        confirmDisabled={deletingUsed || deletePending}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </div>
  )
}
