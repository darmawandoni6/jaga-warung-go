import { PackageCheck } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Card } from '@/components/ui/card'
import type { LowStockProduct } from '@/features/dashboard/types/dashboard.types'
import { formatNumber } from '@/lib/format'
import { getStockStatus } from '@/lib/stock'

interface LowStockCardProps {
  products: LowStockProduct[]
}

export function LowStockCard({ products }: LowStockCardProps) {
  return (
    <Card
      title="Low Stock Products"
      description="Produk aktif dengan stok mendekati atau mencapai batas minimum"
    >
      {products.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="Stok aman"
          description="Tidak ada produk yang berada di bawah stok minimum."
        />
      ) : (
        <ul className="divide-y divide-border">
          {products.map((product) => {
            const status = getStockStatus(product.stok, product.stok_minimum)
            return (
              <li
                key={product.product_id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Stok {formatNumber(product.stok)} {product.satuan} · minimum{' '}
                    {formatNumber(product.stok_minimum)} {product.satuan}
                  </p>
                </div>
                <StatusBadge
                  variant={status === 'out_of_stock' ? 'danger' : 'warning'}
                >
                  {status === 'out_of_stock' ? 'Out of Stock' : 'Low Stock'}
                </StatusBadge>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
