import { SearchInput } from '@/components/shared/search-input/search-input'
import { Select } from '@/components/ui/select'
import type { CategoryRecord } from '@/types/catalog.types'
import type { InventoryStockStatus } from '@/types/inventory.types'

interface InventoryFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: CategoryRecord[]
  status: InventoryStockStatus | ''
  onStatusChange: (value: InventoryStockStatus | '') => void
}

export function InventoryFilters({
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  categories,
  status,
  onStatusChange,
}: InventoryFiltersProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        ariaLabel="Cari produk"
        placeholder="Cari nama atau barcode..."
        className="lg:max-w-sm"
      />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:ml-auto lg:w-[340px]">
        <Select
          aria-label="Filter kategori"
          value={categoryId}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="h-9 bg-card"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter status stok"
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as InventoryStockStatus | '')
          }
          className="h-9 bg-card"
        >
          <option value="">All Stock Status</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </Select>
      </div>
    </div>
  )
}
