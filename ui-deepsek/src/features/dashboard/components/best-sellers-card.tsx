import { PackageSearch } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { ProductThumbnail } from '@/components/shared/product-thumbnail/product-thumbnail'
import { Card } from '@/components/ui/card'
import type { BestSeller } from '@/features/dashboard/types/dashboard.types'
import { formatNumber } from '@/lib/format'

interface BestSellersCardProps {
  bestSellers: BestSeller[]
}

export function BestSellersCard({ bestSellers }: BestSellersCardProps) {
  const items = bestSellers.slice(0, 5)

  return (
    <Card
      title="Best Selling Products"
      description="Top 5 produk terlaris pada periode terpilih"
    >
      {items.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="Belum ada produk terjual"
          description="Produk yang terjual pada periode ini akan tampil di sini."
        />
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li
              key={item.product_id}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <ProductThumbnail
                src={item.image_url}
                alt={item.product_name}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {item.product_name}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {item.category_name}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  {formatNumber(item.quantity_sold)}
                </p>
                <p className="text-xs text-muted-foreground">terjual</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
