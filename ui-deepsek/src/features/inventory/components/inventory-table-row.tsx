import { History, SlidersHorizontal } from 'lucide-react'
import { ProductThumbnail } from '@/components/shared/product-thumbnail/product-thumbnail'
import { Button } from '@/components/ui/button'
import { StockStatusBadge } from '@/features/inventory/components/stock-status-badge'
import { formatNumber } from '@/lib/format'
import type { ProductRecord } from '@/types/catalog.types'

interface InventoryTableRowProps {
  product: ProductRecord
  onAdjust: (product: ProductRecord) => void
  onHistory: (product: ProductRecord) => void
}

export function InventoryTableRow({
  product,
  onAdjust,
  onHistory,
}: InventoryTableRowProps) {
  return (
    <tr className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40">
      <td className="px-4 py-3.5 sm:px-5">
        <div className="flex min-w-[220px] items-center gap-3">
          <ProductThumbnail src={product.image_url} alt={product.name} />
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-medium text-foreground">
              {product.name}
            </p>
            {!product.aktif ? (
              <p className="mt-0.5 text-xs text-muted-foreground">Nonaktif</p>
            ) : null}
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-muted-foreground sm:px-5">
        {product.barcode}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-foreground sm:px-5">
        {product.category?.name ?? '-'}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium tabular-nums text-foreground sm:px-5">
        {formatNumber(product.stok)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-muted-foreground sm:px-5">
        {formatNumber(product.stok_minimum)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {product.satuan || '-'}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <StockStatusBadge
          stok={product.stok}
          stokMinimum={product.stok_minimum}
        />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Sesuaikan stok ${product.name}`}
            title="Sesuaikan Stok"
            className="h-8 w-8"
            disabled={!product.aktif}
            onClick={() => onAdjust(product)}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Riwayat penyesuaian ${product.name}`}
            title="Riwayat Penyesuaian"
            className="h-8 w-8"
            onClick={() => onHistory(product)}
          >
            <History className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </td>
    </tr>
  )
}
