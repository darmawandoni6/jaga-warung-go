import { ProductThumbnail } from '@/components/shared/product-thumbnail/product-thumbnail'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { cn } from '@/lib/cn'
import { formatCurrency, formatNumber } from '@/lib/format'
import { getStockStatus } from '@/lib/stock'
import type { ProductRecord } from '@/types/catalog.types'

interface PosProductCardProps {
  product: ProductRecord
  quantityInCart: number
  disabled: boolean
  onAdd: (product: ProductRecord) => void
}

export function PosProductCard({
  product,
  quantityInCart,
  disabled,
  onAdd,
}: PosProductCardProps) {
  const stockStatus = getStockStatus(product.stok, product.stok_minimum)
  const inactive = !product.aktif
  const outOfStock = product.stok <= 0
  const atMaxStock =
    !outOfStock && quantityInCart > 0 && quantityInCart >= product.stok
  const isDisabled = disabled || inactive || outOfStock || atMaxStock

  return (
    <button
      type="button"
      data-product-id={product.id}
      disabled={isDisabled}
      onClick={() => onAdd(product)}
      aria-label={`Tambah ${product.name} ke keranjang`}
      className={cn(
        'flex h-full flex-col rounded-card border border-border bg-card p-3.5 text-left shadow-sm transition-all',
        !isDisabled &&
          'hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isDisabled && 'cursor-not-allowed opacity-70',
      )}
    >
      <div className="flex items-start gap-3">
        <ProductThumbnail
          src={product.image_url}
          alt={product.name}
          className="h-14 w-14 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
            {product.name}
          </p>
          <p className="mt-1 text-sm font-semibold tabular-nums text-primary">
            {formatCurrency(product.harga_jual)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Stok {formatNumber(product.stok)} {product.satuan}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {inactive ? (
          <StatusBadge variant="neutral">Nonaktif</StatusBadge>
        ) : outOfStock ? (
          <StatusBadge variant="danger">Stok habis</StatusBadge>
        ) : stockStatus === 'low_stock' ? (
          <StatusBadge variant="warning">Stok menipis</StatusBadge>
        ) : null}
        {quantityInCart > 0 ? (
          <StatusBadge variant="info">
            {quantityInCart} di keranjang
          </StatusBadge>
        ) : null}
        {atMaxStock ? (
          <StatusBadge variant="warning">Maks. stok</StatusBadge>
        ) : null}
      </div>
    </button>
  )
}
