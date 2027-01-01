import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CreateDebtDialog } from '@/features/debts/components/create-debt-dialog'
import { DebtFilters } from '@/features/debts/components/debt-filters'
import { DebtsSkeleton } from '@/features/debts/components/debts-skeleton'
import { DebtSummaryCards } from '@/features/debts/components/debt-summary-cards'
import { DebtTable } from '@/features/debts/components/debt-table'
import { useDebtsPage } from '@/features/debts/hooks/use-debts-page'
import type { DebtStatus } from '@/types/debt.types'

const PAGE_SIZE = 10

export function DebtsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<DebtStatus | ''>('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const { data, isLoading, error, retry, createDebt } = useDebtsPage({
    search: search || undefined,
    status: status || undefined,
    page,
    per_page: PAGE_SIZE,
  })

  useEffect(() => {
    if (!data || isLoading) return
    const maxPage = Math.max(data.response.total_page, 1)
    if (page > maxPage) setPage(maxPage)
  }, [data, isLoading, page])

  const handleStatusChange = (value: DebtStatus | '') => {
    setStatus(value)
    setPage(1)
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Debts"
        description="Kelola kasbon pelanggan dan pembayarannya."
        actions={
          <Button
            size="sm"
            disabled={isLoading}
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Debt
          </Button>
        }
      />

      {isLoading ? <DebtsSkeleton variant="list" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <div className="space-y-5">
          <DebtSummaryCards summary={data.summary} />
          <Card
            title="Debt List"
            description={`${data.response.total} kasbon ditemukan`}
            contentClassName="p-0 sm:p-0"
          >
            <div className="border-b border-border p-4 sm:p-5">
              <DebtFilters
                search={searchInput}
                onSearchChange={setSearchInput}
                status={status}
                onStatusChange={handleStatusChange}
              />
            </div>
            <DebtTable
              response={data.response}
              onPageChange={setPage}
              onCreate={() => setCreateOpen(true)}
            />
          </Card>
        </div>
      ) : null}

      <CreateDebtDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={createDebt}
      />
    </div>
  )
}
