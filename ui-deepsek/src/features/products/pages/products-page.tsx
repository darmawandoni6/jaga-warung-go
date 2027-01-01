import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ProductFilters } from '@/features/products/components/product-filters'
import { ProductFormDialog } from '@/features/products/components/product-form-dialog'
import { ProductSummaryCards } from '@/features/products/components/product-summary-cards'
import { ProductTable } from '@/features/products/components/product-table'
import { ProductsSkeleton } from '@/features/products/components/products-skeleton'
import { useProductsPage } from '@/features/products/hooks/use-products-page'
import { useToast } from '@/hooks/use-toast'
import type {
  CategoryRecord,
  ProductRecord,
  ProductSortBy,
  SortDirection,
} from '@/types/catalog.types'

const PAGE_SIZE = 10
const EMPTY_CATEGORIES: CategoryRecord[] = []
type ActiveFilter = 'all' | 'active' | 'inactive'

export function ProductsPage() {
  const { toast } = useToast()
  const [searchParams] = useSearchParams()
  const highlightId = searchParams.get('highlight') ?? undefined

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState<ProductSortBy>('created_at')
  const [sortDir, setSortDir] = useState<SortDirection>('desc')
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(
    null,
  )
  const [deletingProduct, setDeletingProduct] = useState<ProductRecord | null>(
    null,
  )
  const [deletePending, setDeletePending] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    if (!highlightId) return
    setSearchInput('')
    setSearch('')
    setCategoryId('')
    setActiveFilter('all')
    setLowStockOnly(false)
    setSortBy('created_at')
    setSortDir('desc')
    setPage(1)
  }, [highlightId])

  const {
    data,
    isLoading,
    error,
    retry,
    saveProduct,
    deactivateProduct,
    deleteProduct,
  } = useProductsPage({
    search: search || undefined,
    category_id: categoryId || undefined,
    aktif:
      activeFilter === 'all' ? undefined : activeFilter === 'active',
    low_stock: lowStockOnly || undefined,
    sort_by: sortBy,
    sort_dir: sortDir,
    page,
    per_page: PAGE_SIZE,
  })

  useEffect(() => {
    if (!data || isLoading) return
    const maxPage = Math.max(data.response.total_page, 1)
    if (page > maxPage) setPage(maxPage)
  }, [data, isLoading, page])

  useEffect(() => {
    if (!highlightId || !data || isLoading) return
    const row = document.querySelector(
      `[data-product-id="${highlightId}"]`,
    )
    if (!row) return
    const frame = window.requestAnimationFrame(() => {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [highlightId, data, isLoading])

  const openCreate = () => {
    setEditingProduct(null)
    setFormOpen(true)
  }

  const openEdit = (product: ProductRecord) => {
    setEditingProduct(product)
    setFormOpen(true)
  }

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open)
    if (!open) setEditingProduct(null)
  }

  const handleCategoryChange = (value: string) => {
    setCategoryId(value)
    setPage(1)
  }

  const handleActiveFilterChange = (value: ActiveFilter) => {
    setActiveFilter(value)
    setPage(1)
  }

  const handleLowStockChange = (value: boolean) => {
    setLowStockOnly(value)
    setPage(1)
  }

  const handleSortByChange = (value: ProductSortBy) => {
    setSortBy(value)
    setPage(1)
  }

  const handleSortDirChange = (value: SortDirection) => {
    setSortDir(value)
    setPage(1)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingProduct || deletePending) return
    const target = deletingProduct
    setDeletePending(true)
    try {
      const result = target.aktif
        ? await deactivateProduct(target.id)
        : await deleteProduct(target.id)
      if (!result.ok) {
        toast({
          title: 'Gagal memperbarui produk',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: target.aktif
          ? 'Produk berhasil dinonaktifkan'
          : 'Produk berhasil dihapus permanen',
        description: target.aktif
          ? `${target.name} tidak lagi berstatus aktif.`
          : `${target.name} telah dihapus dari data dummy lokal.`,
        variant: 'success',
      })
      setDeletingProduct(null)
    } finally {
      setDeletePending(false)
    }
  }

  const handleDeleteDialogChange = (open: boolean) => {
    if (!open && deletePending) return
    if (!open) setDeletingProduct(null)
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Products"
        description="Kelola data produk, harga, dan stok toko."
        actions={
          <Button size="sm" disabled={isLoading} onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Product
          </Button>
        }
      />

      {isLoading ? <ProductsSkeleton /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <div className="space-y-5">
          <ProductSummaryCards summary={data.summary} />
          <Card
            title="Product List"
            description={`${data.response.total} produk ditemukan`}
            contentClassName="p-0 sm:p-0"
          >
            <div className="border-b border-border p-4 sm:p-5">
              <ProductFilters
                search={searchInput}
                onSearchChange={setSearchInput}
                categoryId={categoryId}
                onCategoryChange={handleCategoryChange}
                categories={data.categories}
                activeFilter={activeFilter}
                onActiveFilterChange={handleActiveFilterChange}
                lowStockOnly={lowStockOnly}
                onLowStockOnlyChange={handleLowStockChange}
                sortBy={sortBy}
                onSortByChange={handleSortByChange}
                sortDir={sortDir}
                onSortDirChange={handleSortDirChange}
              />
            </div>
            <ProductTable
              response={data.response}
              highlightId={highlightId}
              onEdit={openEdit}
              onDeleteRequest={setDeletingProduct}
              onAdd={openCreate}
              onPageChange={setPage}
            />
          </Card>
        </div>
      ) : null}

      <ProductFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        product={editingProduct}
        categories={data?.categories ?? EMPTY_CATEGORIES}
        onSubmit={saveProduct}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        onOpenChange={handleDeleteDialogChange}
        title={
          deletingProduct?.aktif
            ? 'Nonaktifkan produk?'
            : 'Hapus produk permanen?'
        }
        description={
          deletingProduct?.aktif
            ? `Produk ${deletingProduct?.name ?? ''} akan dinonaktifkan (soft delete) dan tidak lagi berstatus Active. Data tetap tersimpan di mock lokal.`
            : `Produk ${deletingProduct?.name ?? ''} akan dihapus permanen dari data dummy lokal. Tindakan ini tidak dapat dibatalkan.`
        }
        confirmLabel={
          deletePending
            ? 'Memproses...'
            : deletingProduct?.aktif
              ? 'Nonaktifkan'
              : 'Hapus Permanen'
        }
        cancelLabel="Batal"
        destructive
        confirmDisabled={deletePending}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </div>
  )
}
