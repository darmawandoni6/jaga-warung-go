import { Card } from '@/components/ui/card'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { SalesChart } from '@/features/dashboard/components/sales-chart'
import type {
  DashboardPeriod,
  DashboardSummary,
  SalesChartPoint,
} from '@/features/dashboard/types/dashboard.types'
import { formatDate, formatNumber } from '@/lib/format'

interface SalesAnalyticsCardProps {
  period: DashboardPeriod
  summary: DashboardSummary
  salesSeries: SalesChartPoint[]
}

export function SalesAnalyticsCard({
  period,
  summary,
  salesSeries,
}: SalesAnalyticsCardProps) {
  return (
    <Card
      title="Sales Analytics"
      description={`${formatDate(period.from)} – ${formatDate(period.to)}`}
    >
      <SalesChart data={salesSeries} />
      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
        <div>
          <p className="text-xs text-muted-foreground">Total Sales</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            <CurrencyDisplay value={summary.total_sales} />
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Transactions</p>
          <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
            {formatNumber(summary.total_transactions)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Products Sold</p>
          <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
            {formatNumber(summary.total_products_sold)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Net Profit</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            <CurrencyDisplay value={summary.net_profit} />
          </p>
        </div>
      </div>
    </Card>
  )
}
