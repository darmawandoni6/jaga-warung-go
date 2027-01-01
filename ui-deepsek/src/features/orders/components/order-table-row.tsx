import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { buttonVariants } from '@/components/ui/button'
import {
  formatOrderReference,
  getOrderStatusMeta,
} from '@/features/orders/lib/status'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { OrderRecord } from '@/types/order.types'

interface OrderTableRowProps {
  order: OrderRecord
}

export function OrderTableRow({ order }: OrderTableRowProps) {
  const statusMeta = getOrderStatusMeta(order.status)
  const itemCount = order.items.reduce((sum, item) => sum + item.jumlah, 0)

  return (
    <tr className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40">
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <span
          className="font-mono text-xs font-medium text-foreground"
          title={order.id}
        >
          {formatOrderReference(order.id)}
        </span>
      </td>
      <td className="px-4 py-3.5 sm:px-5">
        <p className="text-sm font-medium text-foreground">
          {order.customer_name ?? 'Walk-in'}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {order.customer_phone ?? '-'}
        </p>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {formatDateTime(order.created_at)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-foreground sm:px-5">
        {formatNumber(itemCount)} item
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium text-foreground sm:px-5">
        <CurrencyDisplay value={order.total} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <StatusBadge variant={statusMeta.variant}>
          {statusMeta.label}
        </StatusBadge>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex items-center justify-end">
          <Link
            to={`/orders/${order.id}`}
            aria-label={`Lihat detail order ${formatOrderReference(order.id)}`}
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Detail
          </Link>
        </div>
      </td>
    </tr>
  )
}
