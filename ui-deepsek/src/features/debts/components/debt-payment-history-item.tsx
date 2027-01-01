import { Loader2, RefreshCw, XCircle } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { PaymentQr } from '@/components/shared/payment-qr/payment-qr'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Button } from '@/components/ui/button'
import { formatDebtPaymentReference } from '@/lib/debt-status'
import {
  formatPaymentReason,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from '@/lib/order-status'
import { formatDateTime } from '@/lib/format'
import type { DebtPaymentAction } from '@/features/debts/types/debt-ui.types'
import type { DebtPaymentRecord } from '@/types/debt.types'

interface DebtPaymentHistoryItemProps {
  payment: DebtPaymentRecord
  busy: boolean
  loadingAction: DebtPaymentAction | null
  onSync: (paymentId: string) => void
  onCancel: (paymentId: string) => void
}

export function DebtPaymentHistoryItem({
  payment,
  busy,
  loadingAction,
  onSync,
  onCancel,
}: DebtPaymentHistoryItemProps) {
  const statusMeta = getPaymentStatusMeta(payment.status)
  const paymentRef = formatDebtPaymentReference(payment.id)
  const isPending = payment.status === 'pending'

  return (
    <li className="flex flex-col gap-4 px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
            <span className="font-mono" title={payment.id}>
              {payment.id}
            </span>
          </p>
          <p className="text-[13px] text-muted-foreground">
            Dibuat {formatDateTime(payment.created_at)}
            {payment.paid_at
              ? ` • Dibayar ${formatDateTime(payment.paid_at)}`
              : ''}
          </p>
          {payment.metode === 'qris' ? (
            <>
              <p className="text-[13px] text-muted-foreground">
                Gateway {payment.gateway_provider ?? '-'}
                {payment.gateway_status
                  ? ` • status ${payment.gateway_status}`
                  : ''}
                {payment.expires_at
                  ? ` • kedaluwarsa ${formatDateTime(payment.expires_at)}`
                  : ''}
              </p>
              {payment.gateway_transaction_id ? (
                <p className="break-all text-[13px] text-muted-foreground">
                  Gateway Trx ID:{' '}
                  <span className="font-mono">
                    {payment.gateway_transaction_id}
                  </span>
                </p>
              ) : null}
            </>
          ) : null}
          {payment.reason ? (
            <p className="text-[13px] text-muted-foreground">
              Alasan: {formatPaymentReason(payment.reason)}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
          <CurrencyDisplay
            value={payment.amount}
            className="text-sm font-semibold text-foreground"
          />
          {isPending ? (
            <span className="text-xs text-muted-foreground">{paymentRef}</span>
          ) : null}
        </div>
      </div>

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
            {payment.metode === 'qris'
              ? 'Pembayaran QRIS berstatus pending. Sinkronkan status atau batalkan pembayaran; sisa kasbon belum berubah sampai pembayaran lunas.'
              : 'Pembayaran berstatus pending. Batalkan pembayaran bila diperlukan.'}
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              aria-label={`Batalkan pembayaran ${paymentRef}`}
              onClick={() => onCancel(payment.id)}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {loadingAction === 'cancel' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4" aria-hidden="true" />
              )}
              {loadingAction === 'cancel'
                ? 'Membatalkan...'
                : 'Batalkan Pembayaran'}
            </Button>
            {payment.metode === 'qris' ? (
              <Button
                size="sm"
                disabled={busy}
                aria-label={`Sync pembayaran ${paymentRef}`}
                onClick={() => onSync(payment.id)}
              >
                {loadingAction === 'sync' ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                {loadingAction === 'sync' ? 'Menyinkronkan...' : 'Sync Status'}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </li>
  )
}
