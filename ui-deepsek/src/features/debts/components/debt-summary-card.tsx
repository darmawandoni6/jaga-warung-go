import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Card } from '@/components/ui/card'
import { formatDebtReference, getDebtStatusMeta } from '@/lib/debt-status'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import type { DebtRecord } from '@/types/debt.types'

interface DebtSummaryCardProps {
  debt: DebtRecord
}

export function DebtSummaryCard({ debt }: DebtSummaryCardProps) {
  const statusMeta = getDebtStatusMeta(debt.status)
  const paidAmount = Math.max(0, debt.amount - debt.remaining_amount)
  const paidPercent =
    debt.amount > 0
      ? Math.min(100, Math.max(0, (paidAmount / debt.amount) * 100))
      : 0
  const paidPercentLabel = Math.round(paidPercent)

  return (
    <Card
      title="Ringkasan Kasbon"
      description={`Referensi ${formatDebtReference(debt.id)}`}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {debt.is_overdue ? (
            <StatusBadge variant="danger">Overdue</StatusBadge>
          ) : null}
          <StatusBadge variant={statusMeta.variant}>
            {statusMeta.label}
          </StatusBadge>
        </div>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <dl className="grid gap-4 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Pelanggan</dt>
            <dd className="mt-1">
              <p className="font-medium text-foreground">
                {debt.customer_name}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {debt.customer_phone}
              </p>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Debt ID</dt>
            <dd className="mt-1 break-all font-mono text-xs text-foreground">
              {debt.id}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Jumlah Kasbon</dt>
            <dd className="mt-1 font-medium text-foreground">
              <CurrencyDisplay value={debt.amount} />
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Jatuh Tempo</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatDate(debt.due_date)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Alasan</dt>
            <dd className="mt-1 break-words font-medium text-foreground">
              {debt.reason ?? '-'}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Dibuat</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatDateTime(debt.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Diperbarui</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatDateTime(debt.updated_at)}
            </dd>
          </div>
          {debt.paid_at ? (
            <div>
              <dt className="text-muted-foreground">Dibayar</dt>
              <dd className="mt-1 font-medium text-success">
                {formatDateTime(debt.paid_at)}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="space-y-3 rounded-control border border-border bg-muted/30 p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Sisa Saldo
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              <CurrencyDisplay value={debt.remaining_amount} />
            </p>
          </div>
          <div className="space-y-1.5">
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Progres pembayaran kasbon"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={paidPercentLabel}
            >
              <div
                className={
                  debt.status === 'paid'
                    ? 'h-full rounded-full bg-success'
                    : 'h-full rounded-full bg-primary'
                }
                style={{ width: `${paidPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span>Terbayar {formatCurrency(paidAmount)}</span>
              <span className="tabular-nums">{paidPercentLabel}%</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5 text-[13px] text-muted-foreground">
            <span>Total Kasbon</span>
            <CurrencyDisplay value={debt.amount} className="text-foreground" />
          </div>
        </div>
      </div>
    </Card>
  )
}
