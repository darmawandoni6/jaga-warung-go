import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { PaymentMethod, PaymentStatus } from '@/types/order.types'

interface PaymentFiltersProps {
  status: PaymentStatus | ''
  onStatusChange: (value: PaymentStatus | '') => void
  metode: PaymentMethod | ''
  onMetodeChange: (value: PaymentMethod | '') => void
  orderId: string
  onOrderIdChange: (value: string) => void
}

export function PaymentFilters({
  status,
  onStatusChange,
  metode,
  onMetodeChange,
  orderId,
  onOrderIdChange,
}: PaymentFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <Input
        type="text"
        aria-label="Filter order ID"
        placeholder="Filter Order ID..."
        spellCheck={false}
        value={orderId}
        onChange={(event) => onOrderIdChange(event.target.value)}
        className="h-9 bg-card font-mono text-xs sm:max-w-sm sm:flex-1"
      />
      <Select
        aria-label="Filter status pembayaran"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as PaymentStatus | '')
        }
        className="h-9 bg-card sm:w-[180px]"
      >
        <option value="">All Status</option>
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="cancelled">Cancelled</option>
        <option value="expired">Expired</option>
        <option value="failed">Failed</option>
      </Select>
      <Select
        aria-label="Filter metode pembayaran"
        value={metode}
        onChange={(event) =>
          onMetodeChange(event.target.value as PaymentMethod | '')
        }
        className="h-9 bg-card sm:w-[180px]"
      >
        <option value="">All Methods</option>
        <option value="cash">Cash</option>
        <option value="qris">QRIS</option>
      </Select>
    </div>
  )
}
