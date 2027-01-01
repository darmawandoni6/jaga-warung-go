import { Pencil, PowerOff, Trash2 } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { ProductThumbnail } from '@/components/shared/product-thumbnail/product-thumbnail'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { getStockStatus } from '@/lib/stock'
import type { ProductRecord } from '@/types/catalog.types'

interface ProductTableRowProps {
  product: ProductRecord
  highlighted?: boolean
  onEdit: (product: ProductRecord) => void
  onDeleteRequest: (product: ProductRecord) => void
}

export function ProductTableRow({
  product,
  highlighted = false,
  onEdit,
  onDeleteRequest,
}: ProductTableRowProps) {
  const stockStatus = getStockStatus(product.stok, product.stok_minimum)

  return (
    <tr
      data-product-id={product.id}
      data-highlighted={highlighted ? 'true' : undefined}
      className={cn(
        'border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40',
        highlighted && 'bg-primary/5 hover:bg-primary/5',
      )}
    >
      <td className="px-4 py-3.5 sm:px-5">
        <div className="flex min-w-[220px] items-center gap-3">
          <ProductThumbnail src={product.image_url} alt={product.name} />
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-medium text-foreground">
              {product.name}
            </p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-muted-foreground sm:px-5">
        {product.barcode}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-foreground sm:px-5">
        {product.category?.name ?? '-'}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-foreground sm:px-5">
        <CurrencyDisplay value={product.harga_modal} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium text-foreground sm:px-5">
        <CurrencyDisplay value={product.harga_jual} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-foreground sm:px-5">
        {formatNumber(product.stok)}{' '}
        <span className="text-muted-foreground">{product.satuan}</span>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge variant={product.aktif ? 'success' : 'neutral'}>
            {product.aktif ? 'Active' : 'Inactive'}
          </StatusBadge>
          {stockStatus === 'out_of_stock' ? (
            <StatusBadge variant="danger">Out of Stock</StatusBadge>
          ) : stockStatus === 'low_stock' ? (
            <StatusBadge variant="warning">Low Stock</StatusBadge>
          ) : null}
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${product.name}`}
            title="Edit"
            className="h-8 w-8"
            onClick={() => onEdit(product)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              product.aktif
                ? `Nonaktifkan ${product.name}`
                : `Hapus ${product.name} permanen`
            }
            title={product.aktif ? 'Nonaktifkan' : 'Hapus Permanen'}
            className={cn(
              'h-8 w-8',
              product.aktif
                ? 'text-muted-foreground hover:text-destructive'
                : 'text-destructive hover:bg-destructive/10 hover:text-destructive',
            )}
            onClick={() => onDeleteRequest(product)}
          >
            {product.aktif ? (
              <PowerOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </td>
    </tr>
  )
}
