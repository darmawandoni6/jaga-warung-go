import type { ReactNode } from 'react'

const statusStyles = {
  draft: 'bg-muted text-muted-foreground',
  pending_payment: 'bg-warning/10 text-warning',
  paid: 'bg-success/10 text-success',
  pending: 'bg-warning/10 text-warning',
  cancelled: 'bg-muted text-muted-foreground',
  expired: 'bg-muted text-muted-foreground',
  failed: 'bg-destructive/10 text-destructive',
  active: 'bg-warning/10 text-warning',
  inactive: 'bg-muted text-muted-foreground',
} as const

export function StatusBadge({ status, children }: { status: keyof typeof statusStyles; children: ReactNode }) {
  return <span className={`inline-flex min-h-6 items-center rounded-full px-2 text-xs font-medium ${statusStyles[status]}`}>{children}</span>
}
