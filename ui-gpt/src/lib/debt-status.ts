import type { DebtStatus } from '@/types/debt.types'

type StatusVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'info'

const debtStatusMeta: Record<
  DebtStatus,
  { label: string; variant: StatusVariant }
> = {
  active: { label: 'Active', variant: 'info' },
  paid: { label: 'Paid', variant: 'success' },
}

export function getDebtStatusMeta(status: DebtStatus) {
  return debtStatusMeta[status]
}

export function formatDebtReference(id: string) {
  const compact = id.replace(/-/g, '').toUpperCase()
  return `#${compact.slice(0, 4)}-${compact.slice(-4)}`
}

export function formatDebtPaymentReference(id: string) {
  const compact = id.replace(/-/g, '').toUpperCase()
  return `#${compact.slice(0, 4)}-${compact.slice(-4)}`
}
