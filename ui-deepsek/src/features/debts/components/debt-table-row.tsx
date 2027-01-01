import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { buttonVariants } from '@/components/ui/button'
import { getDebtStatusMeta } from '@/lib/debt-status'
import { formatDate } from '@/lib/format'
import type { DebtRecord } from '@/types/debt.types'

interface DebtTableRowProps {
  debt: DebtRecord
}

export function DebtTableRow({ debt }: DebtTableRowProps) {
  const statusMeta = getDebtStatusMeta(debt.status)

  return (
    <tr className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40">
      <td className="px-4 py-3.5 sm:px-5">
        <p className="min-w-[160px] text-sm font-medium text-foreground">
          {debt.customer_name}
        </p>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {debt.customer_phone}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-foreground sm:px-5">
        <CurrencyDisplay value={debt.amount} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium text-foreground sm:px-5">
        <CurrencyDisplay value={debt.remaining_amount} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {formatDate(debt.due_date)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <StatusBadge variant={statusMeta.variant}>
          {statusMeta.label}
        </StatusBadge>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        {debt.is_overdue ? (
          <StatusBadge variant="danger">Overdue</StatusBadge>
        ) : (
          <span className="text-[13px] text-muted-foreground">-</span>
        )}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex items-center justify-end">
          <Link
            to={`/debts/${debt.id}`}
            aria-label={`Lihat detail kasbon ${debt.customer_name}`}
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
