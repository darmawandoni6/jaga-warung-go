import { ArrowRight, HandCoins } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { DashboardSummary } from '@/features/dashboard/types/dashboard.types'
import { formatNumber } from '@/lib/format'

interface OutstandingDebtsCardProps {
  summary: DashboardSummary
}

export function OutstandingDebtsCard({ summary }: OutstandingDebtsCardProps) {
  return (
    <Card
      title="Outstanding Debts"
      description="Total kasbon aktif saat ini, tidak dibatasi periode."
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-warning/10 text-warning">
            <HandCoins className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-semibold leading-none tracking-tight text-foreground">
              <CurrencyDisplay value={summary.outstanding_debt_total} />
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {formatNumber(summary.outstanding_debt_count)} kasbon aktif
            </p>
          </div>
        </div>
        <Link
          to="/debts"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          Lihat Debts
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  )
}
