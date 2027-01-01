import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'

interface CurrencyDisplayProps {
  value: number
  className?: string
}

export function CurrencyDisplay({ value, className }: CurrencyDisplayProps) {
  return (
    <span className={cn('tabular-nums', className)}>{formatCurrency(value)}</span>
  )
}
