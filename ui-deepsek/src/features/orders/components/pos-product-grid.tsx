import { PackageSearch } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { PosProductCard } from '@/features/orders/components/pos-product-card'
import type { ProductRecord } from '@/types/catalog.types'

interface PosProductGridProps {
  products: ProductRecord[]
  cartQuantities: Record<string, number>
  disabled: boolean
  onAdd: (product: ProductRecord) => void
}

export function PosProductGrid({
  products,
  cartQuantities,
  disabled,
  onAdd,
}: PosProductGridProps) {
  if (products.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="Produk tidak ditemukan"
        description="Coba ubah kata kunci pencarian atau filter kategori."
      />
    )
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {products.map((product) => (
        <PosProductCard
          key={product.id}
          product={product}
          quantityInCart={cartQuantities[product.id] ?? 0}
          disabled={disabled}
          onAdd={onAdd}
        />
      ))}
    </div>
  )
}
