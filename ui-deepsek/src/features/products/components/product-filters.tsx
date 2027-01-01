import { SearchInput } from '@/components/shared/search-input/search-input'
import { Checkbox } from '@/components/ui/checkbox'
import { Select } from '@/components/ui/select'
import type {
  CategoryRecord,
  ProductSortBy,
  SortDirection,
} from '@/types/catalog.types'

interface ProductFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: CategoryRecord[]
  activeFilter: 'all' | 'active' | 'inactive'
  onActiveFilterChange: (value: 'all' | 'active' | 'inactive') => void
  lowStockOnly: boolean
  onLowStockOnlyChange: (value: boolean) => void
  sortBy: ProductSortBy
  onSortByChange: (value: ProductSortBy) => void
  sortDir: SortDirection
  onSortDirChange: (value: SortDirection) => void
}

export function ProductFilters({
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  categories,
  activeFilter,
  onActiveFilterChange,
  lowStockOnly,
  onLowStockOnlyChange,
  sortBy,
  onSortByChange,
  sortDir,
  onSortDirChange,
}: ProductFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          ariaLabel="Cari produk"
          placeholder="Cari nama atau barcode..."
          className="lg:max-w-sm"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:ml-auto">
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
            aria-label="Filter status aktif"
            value={activeFilter}
            onChange={(event) =>
              onActiveFilterChange(
                event.target.value as 'all' | 'active' | 'inactive',
              )
            }
            className="h-9 bg-card"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
          <Select
            aria-label="Urutkan produk"
            value={sortBy}
            onChange={(event) =>
              onSortByChange(event.target.value as ProductSortBy)
            }
            className="h-9 bg-card"
          >
            <option value="created_at">Newest</option>
            <option value="name">Name</option>
            <option value="harga_jual">Selling Price</option>
            <option value="stok">Stock</option>
          </Select>
          <Select
            aria-label="Arah pengurutan"
            value={sortDir}
            onChange={(event) =>
              onSortDirChange(event.target.value as SortDirection)
            }
            className="h-9 bg-card"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </Select>
        </div>
      </div>

      <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-control border border-border bg-card px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
        <Checkbox
          checked={lowStockOnly}
          onChange={(event) => onLowStockOnlyChange(event.target.checked)}
        />
        Low Stock Only
      </label>
    </div>
  )
}
