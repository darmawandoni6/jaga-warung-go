import { CheckCircle2, ReceiptText, Wallet } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatCard } from '@/components/shared/stat-card/stat-card'
import type { DebtSummary } from '@/types/debt.types'

interface DebtSummaryCardsProps {
  summary: DebtSummary
}

export function DebtSummaryCards({ summary }: DebtSummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard
        title="Total Outstanding Debt"
        value={<CurrencyDisplay value={summary.total_outstanding} />}
        icon={Wallet}
        tone="warning"
      />
      <StatCard
        title="Total Debt Created"
        value={<CurrencyDisplay value={summary.total_created} />}
        icon={ReceiptText}
        tone="primary"
      />
      <StatCard
        title="Total Debt Paid"
        value={<CurrencyDisplay value={summary.total_paid} />}
        icon={CheckCircle2}
        tone="success"
      />
    </div>
  )
}
