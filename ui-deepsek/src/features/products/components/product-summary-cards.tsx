import {
  Package,
  PackageCheck,
  PackageX,
  TriangleAlert,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card/stat-card'
import { formatNumber } from '@/lib/format'
import type { ProductSummary } from '@/types/catalog.types'

interface ProductSummaryCardsProps {
  summary: ProductSummary
}

export function ProductSummaryCards({ summary }: ProductSummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Total Products"
        value={formatNumber(summary.total_products)}
        icon={Package}
        tone="primary"
      />
      <StatCard
        title="Active Products"
        value={formatNumber(summary.active_products)}
        icon={PackageCheck}
        tone="success"
      />
      <StatCard
        title="Low Stock"
        value={formatNumber(summary.low_stock)}
        icon={TriangleAlert}
        tone="warning"
      />
      <StatCard
        title="Out of Stock"
        value={formatNumber(summary.out_of_stock)}
        icon={PackageX}
        tone="destructive"
      />
    </div>
  )
}
