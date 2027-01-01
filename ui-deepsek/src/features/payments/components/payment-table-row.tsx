import {
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PaymentAction } from '@/components/shared/payment-action-panel/payment-action-panel'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'
import {
  formatOrderReference,
  formatPaymentReference,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from '@/lib/order-status'
import type { PaymentRecord } from '@/types/order.types'

interface PaymentTableRowProps {
  payment: PaymentRecord
  busy: boolean
  loadingAction: PaymentAction | null
  onComplete: (paymentId: string) => void
  onSync: (paymentId: string) => void
  onCancel: (paymentId: string) => void
}

export function PaymentTableRow({
  payment,
  busy,
  loadingAction,
  onComplete,
  onSync,
  onCancel,
}: PaymentTableRowProps) {
  const statusMeta = getPaymentStatusMeta(payment.status)
  const paymentRef = formatPaymentReference(payment.id)
  const orderRef = formatOrderReference(payment.order_id)
  const isPending = payment.status === 'pending'

  return (
    <tr className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40">
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <span
          className="font-mono text-xs font-medium text-foreground"
          title={payment.id}
        >
          {paymentRef}
        </span>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <Link
          to={`/orders/${payment.order_id}`}
          title={payment.order_id}
          className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          {orderRef}
        </Link>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {formatDateTime(payment.created_at)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-foreground sm:px-5">
        {getPaymentMethodLabel(payment.metode)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium text-foreground sm:px-5">
        <CurrencyDisplay value={payment.jumlah} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <StatusBadge variant={statusMeta.variant}>
          {statusMeta.label}
        </StatusBadge>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Link
            to={`/payments/${payment.id}`}
            aria-label={`Lihat detail pembayaran ${paymentRef}`}
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Detail
          </Link>

          {isPending ? (
            <>
              {payment.metode === 'cash' ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  aria-label={`Selesaikan pembayaran ${paymentRef}`}
                  onClick={() => onComplete(payment.id)}
                >
                  {loadingAction === 'complete' ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {loadingAction === 'complete'
                    ? 'Menyelesaikan...'
                    : 'Selesaikan'}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  aria-label={`Sync status pembayaran ${paymentRef}`}
                  onClick={() => onSync(payment.id)}
                >
                  {loadingAction === 'sync' ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  )}
                  {loadingAction === 'sync' ? 'Menyinkronkan...' : 'Sync'}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                aria-label={`Batalkan pembayaran ${paymentRef}`}
                onClick={() => onCancel(payment.id)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                {loadingAction === 'cancel' ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                )}
                {loadingAction === 'cancel' ? 'Membatalkan...' : 'Batalkan'}
              </Button>
            </>
          ) : null}
        </div>
      </td>
    </tr>
  )
}
