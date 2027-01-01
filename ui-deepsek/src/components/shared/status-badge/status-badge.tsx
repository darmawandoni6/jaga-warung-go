import type { ReactNode } from 'react'
import { Badge, type BadgeProps } from '@/components/ui/badge'

type StatusBadgeVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'info'

interface StatusBadgeProps {
  variant?: StatusBadgeVariant
  children: ReactNode
}

const variantMap: Record<StatusBadgeVariant, BadgeProps['variant']> = {
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  neutral: 'neutral',
  info: 'default',
}

export function StatusBadge({ variant = 'neutral', children }: StatusBadgeProps) {
  return (
    <Badge variant={variantMap[variant]}>
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
      />
      {children}
    </Badge>
  )
}
