import { SearchInput } from '@/components/shared/search-input/search-input'
import { Select } from '@/components/ui/select'
import type { OrderStatus } from '@/types/order.types'

interface OrderFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  status: OrderStatus | ''
  onStatusChange: (value: OrderStatus | '') => void
}

export function OrderFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: OrderFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        ariaLabel="Cari order pelanggan"
        placeholder="Cari nama atau telepon pelanggan..."
        className="sm:max-w-sm"
      />
      <Select
        aria-label="Filter status order"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as OrderStatus | '')
        }
        className="h-9 bg-card sm:ml-auto sm:w-[200px]"
      >
        <option value="">All Status</option>
        <option value="draft">Draft</option>
        <option value="pending_payment">Pending Payment</option>
        <option value="paid">Paid</option>
      </Select>
    </div>
  )
}
