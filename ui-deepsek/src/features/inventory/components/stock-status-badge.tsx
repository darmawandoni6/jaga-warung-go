import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { getStockStatus } from '@/lib/stock'

interface StockStatusBadgeProps {
  stok: number
  stokMinimum: number
}

export function StockStatusBadge({
  stok,
  stokMinimum,
}: StockStatusBadgeProps) {
  const status = getStockStatus(stok, stokMinimum)

  if (status === 'out_of_stock') {
    return <StatusBadge variant="danger">Out of Stock</StatusBadge>
  }
  if (status === 'low_stock') {
    return <StatusBadge variant="warning">Low Stock</StatusBadge>
  }
  return <StatusBadge variant="success">In Stock</StatusBadge>
}
