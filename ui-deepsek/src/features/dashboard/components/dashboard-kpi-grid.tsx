import {
  CircleDollarSign,
  PackageCheck,
  ReceiptText,
  WalletCards,
} from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatCard } from '@/components/shared/stat-card/stat-card'
import type { DashboardSummary } from '@/features/dashboard/types/dashboard.types'
import { formatNumber } from '@/lib/format'

interface DashboardKpiGridProps {
  summary: DashboardSummary
}

export function DashboardKpiGrid({ summary }: DashboardKpiGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Total Sales"
        value={<CurrencyDisplay value={summary.total_sales} />}
        icon={WalletCards}
        tone="primary"
      />
      <StatCard
        title="Total Transactions"
        value={formatNumber(summary.total_transactions)}
        icon={ReceiptText}
        tone="neutral"
      />
      <StatCard
        title="Total Products Sold"
        value={formatNumber(summary.total_products_sold)}
        icon={PackageCheck}
        tone="warning"
      />
      <StatCard
        title="Net Profit"
        value={<CurrencyDisplay value={summary.net_profit} />}
        icon={CircleDollarSign}
        tone="success"
      />
    </div>
  )
}
