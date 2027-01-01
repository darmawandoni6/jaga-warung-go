import { Eye, EyeOff, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DateRangeFilter } from '@/components/shared/date-range-filter/date-range-filter'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Button, buttonVariants } from '@/components/ui/button'
import { BestSellersCard } from '@/features/dashboard/components/best-sellers-card'
import { DashboardKpiGrid } from '@/features/dashboard/components/dashboard-kpi-grid'
import { DashboardSkeleton } from '@/features/dashboard/components/dashboard-skeleton'
import { LowStockCard } from '@/features/dashboard/components/low-stock-card'
import { OutstandingDebtsCard } from '@/features/dashboard/components/outstanding-debts-card'
import { SalesAnalyticsCard } from '@/features/dashboard/components/sales-analytics-card'
import { useDashboard } from '@/features/dashboard/hooks/use-dashboard'
import { getCurrentMonthRange } from '@/lib/date'

export function DashboardPage() {
  const [period, setPeriod] = useState(() => getCurrentMonthRange())
  const [showStatistics, setShowStatistics] = useState(true)
  const { data, isLoading, error, retry } = useDashboard(period)

  const rangeError = !period.from || !period.to
    ? 'Tanggal periode wajib diisi'
    : period.from > period.to
      ? 'Tanggal mulai tidak boleh setelah tanggal selesai'
      : undefined
  const rangeInvalid = Boolean(rangeError)

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Dashboard"
        description="Ringkasan performa penjualan dan operasional toko."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              aria-pressed={showStatistics}
              aria-label={
                showStatistics
                  ? 'Sembunyikan kartu statistik'
                  : 'Tampilkan kartu statistik'
              }
              onClick={() => setShowStatistics((current) => !current)}
              className={
                showStatistics
                  ? 'border-primary/30 bg-primary/5 text-primary hover:bg-primary/10'
                  : undefined
              }
            >
              {showStatistics ? (
                <Eye className="h-4 w-4" aria-hidden="true" />
              ) : (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              )}
              Statistik
            </Button>

            <DateRangeFilter
              from={period.from}
              to={period.to}
              onChange={setPeriod}
              error={rangeError}
            />

            <Link
              to="/orders/new"
              className={buttonVariants({ size: 'default' })}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Order
            </Link>
          </>
        }
      />

      {isLoading ? <DashboardSkeleton /> : null}

      {!isLoading && error ? (
        rangeInvalid ? (
          <div className="rounded-card border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            Pilih rentang tanggal yang valid untuk menampilkan data dashboard.
          </div>
        ) : (
          <ErrorState description={error} onRetry={retry} />
        )
      ) : null}

      {!isLoading && !error && data ? (
        <>
          {showStatistics ? <DashboardKpiGrid summary={data.summary} /> : null}

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.9fr)]">
            <SalesAnalyticsCard
              period={data.period}
              summary={data.summary}
              salesSeries={data.sales_series}
            />
            <BestSellersCard bestSellers={data.best_sellers} />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <LowStockCard products={data.low_stock_products} />
            <OutstandingDebtsCard summary={data.summary} />
          </div>
        </>
      ) : null}
    </div>
  )
}
