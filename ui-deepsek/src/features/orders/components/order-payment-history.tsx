import { CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  formatPaymentReason,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from '@/features/orders/lib/status'
import { formatDateTime } from '@/lib/format'
import type { PaymentRecord } from '@/types/order.types'

interface OrderPaymentHistoryProps {
  payments: PaymentRecord[]
}

export function OrderPaymentHistory({
  payments,
}: OrderPaymentHistoryProps) {
  return (
    <Card
      title="Payment History"
      description={`${payments.length} pembayaran untuk order ini`}
      contentClassName="p-0 sm:p-0"
    >
      {payments.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={CreditCard}
            title="Belum ada pembayaran"
            description="Order ini belum memiliki riwayat pembayaran."
          />
        </div>
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {payments.map((payment) => {
            const statusMeta = getPaymentStatusMeta(payment.status)
            return (
              <li
                key={payment.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {getPaymentMethodLabel(payment.metode)}
                    </p>
                    <StatusBadge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </StatusBadge>
                  </div>
                  <p className="break-all text-xs text-muted-foreground">
                    Payment ID:{' '}
                    <span className="font-mono">{payment.id}</span>
                  </p>
                  <p className="text-[13px] text-muted-foreground">
                    Dibuat {formatDateTime(payment.created_at)}
                    {payment.paid_at
                      ? ` • Dibayar ${formatDateTime(payment.paid_at)}`
                      : ''}
                  </p>
                  {payment.metode === 'qris' ? (
                    <p className="text-[13px] text-muted-foreground">
                      Gateway {payment.gateway_provider ?? '-'}
                      {payment.gateway_status
                        ? ` • status ${payment.gateway_status}`
                        : ''}
                      {payment.expires_at
                        ? ` • kedaluwarsa ${formatDateTime(payment.expires_at)}`
                        : ''}
                    </p>
                  ) : null}
                  {payment.reason ? (
                    <p className="text-[13px] text-muted-foreground">
                      Alasan: {formatPaymentReason(payment.reason)}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <CurrencyDisplay
                    value={payment.jumlah}
                    className="text-sm font-semibold text-foreground"
                  />
                  <Link
                    to={`/payments/${payment.id}`}
                    aria-label={`Lihat detail pembayaran ${payment.id}`}
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'sm',
                    })}
                  >
                    Lihat Detail
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
