import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Card } from '@/components/ui/card'
import {
  formatOrderReference,
  getDiscountTypeLabel,
  getOrderStatusMeta,
} from '@/features/orders/lib/status'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import type { OrderRecord } from '@/types/order.types'

interface OrderSummaryCardProps {
  order: OrderRecord
}

export function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  const statusMeta = getOrderStatusMeta(order.status)
  const subtotal = order.items.reduce((sum, item) => sum + item.subtotal, 0)
  const discountDescription =
    order.discount_type === 'percent'
      ? `${getDiscountTypeLabel(order.discount_type)} ${formatNumber(order.discount_value)}%`
      : `${getDiscountTypeLabel(order.discount_type)} ${formatCurrency(order.discount_value)}`

  return (
    <Card
      title="Ringkasan Order"
      description={`Referensi ${formatOrderReference(order.id)}`}
      action={
        <StatusBadge variant={statusMeta.variant}>
          {statusMeta.label}
        </StatusBadge>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <dl className="grid gap-4 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Pelanggan</dt>
            <dd className="mt-1">
              <p className="font-medium text-foreground">
                {order.customer_name ?? 'Walk-in'}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {order.customer_phone ?? '-'}
              </p>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Order ID</dt>
            <dd className="mt-1 break-all font-mono text-xs text-foreground">
              {order.id}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Dibuat</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatDateTime(order.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Diperbarui</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatDateTime(order.updated_at)}
            </dd>
          </div>
          {order.paid_at ? (
            <div>
              <dt className="text-muted-foreground">Dibayar</dt>
              <dd className="mt-1 font-medium text-success">
                {formatDateTime(order.paid_at)}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="space-y-2.5 rounded-control border border-border bg-muted/30 p-4 text-[13px]">
          <div className="flex items-center justify-between gap-3 text-muted-foreground">
            <span>Subtotal</span>
            <CurrencyDisplay
              value={subtotal}
              className="text-foreground"
            />
          </div>
          <div className="flex items-center justify-between gap-3 text-muted-foreground">
            <span>Diskon ({discountDescription})</span>
            <span className="tabular-nums text-foreground">
              {order.discount_amount > 0
                ? `-${formatCurrency(order.discount_amount)}`
                : formatCurrency(0)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5 text-base font-semibold text-foreground">
            <span>Total</span>
            <CurrencyDisplay value={order.total} />
          </div>
        </div>
      </div>
    </Card>
  )
}
