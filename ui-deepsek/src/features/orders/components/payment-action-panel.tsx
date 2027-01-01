import { CheckCircle2, Loader2, RefreshCw, XCircle } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Button } from '@/components/ui/button'
import { PaymentQr } from '@/features/orders/components/payment-qr'
import {
  formatPaymentReason,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from '@/features/orders/lib/status'
import { formatDateTime } from '@/lib/format'
import type { PaymentAction } from '@/features/orders/types/order-ui.types'
import type { PaymentRecord } from '@/types/order.types'

interface PaymentActionPanelProps {
  payment: PaymentRecord
  loadingAction: PaymentAction | null
  onComplete?: () => void
  onSync?: () => void
  onCancel?: () => void
}

export function PaymentActionPanel({
  payment,
  loadingAction,
  onComplete,
  onSync,
  onCancel,
}: PaymentActionPanelProps) {
  const statusMeta = getPaymentStatusMeta(payment.status)
  const loading = Boolean(loadingAction)
  const isPending = payment.status === 'pending'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Pembayaran {getPaymentMethodLabel(payment.metode)}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-foreground">
            <CurrencyDisplay value={payment.jumlah} />
          </p>
        </div>
        <StatusBadge variant={statusMeta.variant}>
          {statusMeta.label}
        </StatusBadge>
      </div>

      <dl className="grid gap-3 text-[13px] sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Metode</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {getPaymentMethodLabel(payment.metode)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Dibuat</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {formatDateTime(payment.created_at)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Diperbarui</dt>
          <dd className="mt-0.5 font-medium text-foreground">
            {formatDateTime(payment.updated_at)}
          </dd>
        </div>
        {payment.paid_at ? (
          <div>
            <dt className="text-muted-foreground">Dibayar</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {formatDateTime(payment.paid_at)}
            </dd>
          </div>
        ) : null}
        {payment.gateway_provider ? (
          <div>
            <dt className="text-muted-foreground">Gateway</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {payment.gateway_provider}
            </dd>
          </div>
        ) : null}
        {payment.gateway_transaction_id ? (
          <div>
            <dt className="text-muted-foreground">Gateway Transaction ID</dt>
            <dd className="mt-0.5 break-all font-mono text-xs text-foreground">
              {payment.gateway_transaction_id}
            </dd>
          </div>
        ) : null}
        {payment.gateway_status ? (
          <div>
            <dt className="text-muted-foreground">Gateway Status</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {payment.gateway_status}
            </dd>
          </div>
        ) : null}
        {payment.reason ? (
          <div>
            <dt className="text-muted-foreground">Alasan Status</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {formatPaymentReason(payment.reason)}
            </dd>
          </div>
        ) : null}
      </dl>

      {payment.metode === 'qris' ? (
        <PaymentQr
          imageUrl={payment.qr_image_url}
          qrString={payment.qr_string}
          expiresAt={payment.expires_at}
        />
      ) : null}

      {isPending ? (
        <div className="space-y-3 rounded-control border border-border bg-muted/30 p-3.5">
          <p className="text-[13px] text-muted-foreground">
            {payment.metode === 'cash'
              ? 'Pembayaran cash diselesaikan secara manual.'
              : 'Selesaikan pembayaran QRIS melalui sinkronisasi status. Tidak ada complete manual untuk QRIS.'}
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onCancel ? (
              <Button
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={onCancel}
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
                {loadingAction === 'cancel'
                  ? 'Membatalkan...'
                  : 'Batalkan Pembayaran'}
              </Button>
            ) : null}
            {payment.metode === 'cash' && onComplete ? (
              <Button
                size="sm"
                disabled={loading}
                onClick={onComplete}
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
                  : 'Selesaikan Pembayaran'}
              </Button>
            ) : null}
            {payment.metode === 'qris' && onSync ? (
              <Button size="sm" disabled={loading} onClick={onSync}>
                {loadingAction === 'sync' ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                {loadingAction === 'sync'
                  ? 'Menyinkronkan...'
                  : 'Sync Status'}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
