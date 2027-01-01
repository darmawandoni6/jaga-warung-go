import { Boxes, Package, PackageX, TriangleAlert } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card/stat-card'
import { formatNumber } from '@/lib/format'
import type { InventorySummary } from '@/types/inventory.types'

interface InventorySummaryCardsProps {
  summary: InventorySummary
}

export function InventorySummaryCards({ summary }: InventorySummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Total Products"
        value={formatNumber(summary.total_products)}
        icon={Package}
        tone="primary"
      />
      <StatCard
        title="Total Stock Items"
        value={formatNumber(summary.total_stock_items)}
        icon={Boxes}
        tone="neutral"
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
