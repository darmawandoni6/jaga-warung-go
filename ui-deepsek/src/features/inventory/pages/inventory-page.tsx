import { History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { InventoryFilters } from '@/features/inventory/components/inventory-filters'
import { InventorySkeleton } from '@/features/inventory/components/inventory-skeleton'
import { InventorySummaryCards } from '@/features/inventory/components/inventory-summary-cards'
import { InventoryTable } from '@/features/inventory/components/inventory-table'
import { useInventoryPage } from '@/features/inventory/hooks/use-inventory-page'
import type { ProductRecord } from '@/types/catalog.types'
import type { InventoryStockStatus } from '@/types/inventory.types'

const PAGE_SIZE = 10

export function InventoryPage() {
  const navigate = useNavigate()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState<InventoryStockStatus | ''>('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const { data, isLoading, error, retry } = useInventoryPage({
    search: search || undefined,
    category_id: categoryId || undefined,
    status: status || undefined,
    page,
    per_page: PAGE_SIZE,
  })

  useEffect(() => {
    if (!data || isLoading) return
    const maxPage = Math.max(data.response.total_page, 1)
    if (page > maxPage) setPage(maxPage)
  }, [data, isLoading, page])

  const handleCategoryChange = (value: string) => {
    setCategoryId(value)
    setPage(1)
  }

  const handleStatusChange = (value: InventoryStockStatus | '') => {
    setStatus(value)
    setPage(1)
  }

  const handleResetFilters = () => {
    setSearchInput('')
    setSearch('')
    setCategoryId('')
    setStatus('')
    setPage(1)
  }

  const handleAdjust = (product: ProductRecord) => {
    navigate(`/inventory/adjustments?product_id=${product.id}`)
  }

  const handleHistory = (product: ProductRecord) => {
    navigate(`/inventory/adjustments?product_id=${product.id}#riwayat`)
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Inventory"
        description="Pantau stok produk dan buka penyesuaian stok."
        actions={
          <Link
            to="/inventory/adjustments"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            Riwayat Penyesuaian
          </Link>
        }
      />

      {isLoading ? <InventorySkeleton /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <div className="space-y-5">
          <InventorySummaryCards summary={data.summary} />
          <Card
            title="Stock Overview"
            description={`${data.response.total} produk ditemukan`}
            contentClassName="p-0 sm:p-0"
          >
            <div className="border-b border-border p-4 sm:p-5">
              <InventoryFilters
                search={searchInput}
                onSearchChange={setSearchInput}
                categoryId={categoryId}
                onCategoryChange={handleCategoryChange}
                categories={data.categories}
                status={status}
                onStatusChange={handleStatusChange}
              />
            </div>
            <InventoryTable
              response={data.response}
              onAdjust={handleAdjust}
              onHistory={handleHistory}
              onResetFilters={handleResetFilters}
              onPageChange={setPage}
            />
          </Card>
        </div>
      ) : null}
    </div>
  )
}
