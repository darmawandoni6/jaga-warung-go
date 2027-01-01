import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { ProductRecord } from '@/types/catalog.types'
import type { AdjustmentStockRecord } from '@/types/inventory.types'

interface AdjustmentHistoryRowProps {
  adjustment: AdjustmentStockRecord
  product: ProductRecord | undefined
}

export function AdjustmentHistoryRow({
  adjustment,
  product,
}: AdjustmentHistoryRowProps) {
  const isIncoming = adjustment.jenis === 'masuk'

  return (
    <tr className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40">
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {formatDateTime(adjustment.created_at)}
      </td>
      <td className="px-4 py-3.5 sm:px-5">
        <p className="min-w-[180px] text-sm font-medium text-foreground">
          {product?.name ?? 'Produk tidak ditemukan'}
        </p>
        {product ? (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {product.barcode}
          </p>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <StatusBadge variant={isIncoming ? 'success' : 'warning'}>
          {isIncoming ? 'Masuk' : 'Keluar'}
        </StatusBadge>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium tabular-nums sm:px-5">
        <span className={isIncoming ? 'text-success' : 'text-warning'}>
          {isIncoming ? '+' : '-'}
          {formatNumber(adjustment.jumlah)}
        </span>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-muted-foreground sm:px-5">
        {formatNumber(adjustment.stok_awal)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium tabular-nums text-foreground sm:px-5">
        {formatNumber(adjustment.stok_akhir)}
      </td>
      <td className="px-4 py-3.5 text-[13px] text-foreground sm:px-5">
        <p className="min-w-[180px] max-w-[320px]">{adjustment.alasan}</p>
      </td>
      <td className="px-4 py-3.5 text-[12px] text-muted-foreground sm:px-5">
        {adjustment.reference_type && adjustment.reference_id ? (
          <div className="min-w-[140px] max-w-[240px] break-all">
            <span className="font-medium text-foreground">
              {adjustment.reference_type}
            </span>
            <span className="block">{adjustment.reference_id}</span>
          </div>
        ) : (
          '-'
        )}
      </td>
    </tr>
  )
}
