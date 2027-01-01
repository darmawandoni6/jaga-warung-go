import { CreditCard } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Card } from '@/components/ui/card'
import { DebtPaymentHistoryItem } from '@/features/debts/components/debt-payment-history-item'
import type { DebtPaymentActionState } from '@/features/debts/types/debt-ui.types'
import type { DebtPaymentRecord } from '@/types/debt.types'

interface DebtPaymentHistoryProps {
  payments: DebtPaymentRecord[]
  paymentAction: DebtPaymentActionState | null
  onSync: (paymentId: string) => void
  onCancel: (paymentId: string) => void
}

export function DebtPaymentHistory({
  payments,
  paymentAction,
  onSync,
  onCancel,
}: DebtPaymentHistoryProps) {
  return (
    <Card
      title="Payment History"
      description={`${payments.length} pembayaran untuk kasbon ini`}
      contentClassName="p-0 sm:p-0"
    >
      {payments.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={CreditCard}
            title="Belum ada pembayaran"
            description="Kasbon ini belum memiliki riwayat pembayaran."
          />
        </div>
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {payments.map((payment) => (
            <DebtPaymentHistoryItem
              key={payment.id}
              payment={payment}
              busy={Boolean(paymentAction)}
              loadingAction={
                paymentAction?.paymentId === payment.id
                  ? paymentAction.action
                  : null
              }
              onSync={onSync}
              onCancel={onCancel}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}
