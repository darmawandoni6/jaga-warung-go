import { SearchInput } from '@/components/shared/search-input/search-input'
import { Select } from '@/components/ui/select'
import type { DebtStatus } from '@/types/debt.types'

interface DebtFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  status: DebtStatus | ''
  onStatusChange: (value: DebtStatus | '') => void
}

export function DebtFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: DebtFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        ariaLabel="Cari kasbon pelanggan"
        placeholder="Cari nama atau telepon pelanggan..."
        className="sm:max-w-sm"
      />
      <Select
        aria-label="Filter status kasbon"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as DebtStatus | '')
        }
        className="h-9 bg-card sm:ml-auto sm:w-[200px]"
      >
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="paid">Paid</option>
      </Select>
    </div>
  )
}
