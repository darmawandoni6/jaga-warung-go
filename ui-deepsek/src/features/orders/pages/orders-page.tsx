import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { OrderFilters } from '@/features/orders/components/order-filters'
import { OrdersSkeleton } from '@/features/orders/components/orders-skeleton'
import { OrderTable } from '@/features/orders/components/order-table'
import { useOrdersPage } from '@/features/orders/hooks/use-orders-page'
import type { OrderStatus } from '@/types/order.types'

const PAGE_SIZE = 10

export function OrdersPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const { data, isLoading, error, retry } = useOrdersPage({
    search: search || undefined,
    status: status || undefined,
    page,
    per_page: PAGE_SIZE,
  })

  useEffect(() => {
    if (!data || isLoading) return
    const maxPage = Math.max(data.total_page, 1)
    if (page > maxPage) setPage(maxPage)
  }, [data, isLoading, page])

  const handleStatusChange = (value: OrderStatus | '') => {
    setStatus(value)
    setPage(1)
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Orders"
        description="Daftar dan riwayat order pelanggan."
        actions={
          <Link
            to="/orders/new"
            className={buttonVariants({ size: 'sm' })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Order
          </Link>
        }
      />

      {isLoading ? <OrdersSkeleton variant="list" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <Card
          title="Order List"
          description={`${data.total} order ditemukan`}
          contentClassName="p-0 sm:p-0"
        >
          <div className="border-b border-border p-4 sm:p-5">
            <OrderFilters
              search={searchInput}
              onSearchChange={setSearchInput}
              status={status}
              onStatusChange={handleStatusChange}
            />
          </div>
          <OrderTable response={data} onPageChange={setPage} />
        </Card>
      ) : null}
    </div>
  )
}
