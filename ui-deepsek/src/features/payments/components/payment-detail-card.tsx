import { Link } from 'react-router-dom'
import {
  PaymentActionPanel,
  type PaymentAction,
} from '@/components/shared/payment-action-panel/payment-action-panel'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Card } from '@/components/ui/card'
import {
  formatOrderReference,
  formatPaymentReference,
  getOrderStatusMeta,
} from '@/lib/order-status'
import type { OrderRecord, PaymentRecord } from '@/types/order.types'

interface PaymentDetailCardProps {
  payment: PaymentRecord
  order: OrderRecord | null
  loadingAction: PaymentAction | null
  onComplete: () => void
  onSync: () => void
  onCancel: () => void
}

export function PaymentDetailCard({
  payment,
  order,
  loadingAction,
  onComplete,
  onSync,
  onCancel,
}: PaymentDetailCardProps) {
  const orderStatusMeta = order ? getOrderStatusMeta(order.status) : null

  return (
    <Card
      title="Detail Pembayaran"
      description={`Referensi ${formatPaymentReference(payment.id)}`}
    >
      <div className="space-y-4">
        <dl className="grid gap-4 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Payment ID</dt>
            <dd className="mt-1 break-all font-mono text-xs text-foreground">
              {payment.id}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Order Terkait</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              <Link
                to={`/orders/${payment.order_id}`}
                title={payment.order_id}
                className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                {formatOrderReference(payment.order_id)}
              </Link>
              {orderStatusMeta ? (
                <StatusBadge variant={orderStatusMeta.variant}>
                  {orderStatusMeta.label}
                </StatusBadge>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Order tidak ditemukan
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="border-t border-border pt-4">
          <PaymentActionPanel
            payment={payment}
            loadingAction={loadingAction}
            onComplete={onComplete}
            onSync={onSync}
            onCancel={onCancel}
          />
        </div>
      </div>
    </Card>
  )
}
