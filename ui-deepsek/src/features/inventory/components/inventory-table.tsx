import { PackageSearch, RotateCcw } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Pagination } from '@/components/shared/pagination/pagination'
import { Button } from '@/components/ui/button'
import { InventoryTableRow } from '@/features/inventory/components/inventory-table-row'
import type { ProductRecord } from '@/types/catalog.types'
import type { InventoryProductListResponse } from '@/types/inventory.types'

interface InventoryTableProps {
  response: InventoryProductListResponse
  onAdjust: (product: ProductRecord) => void
  onHistory: (product: ProductRecord) => void
  onResetFilters: () => void
  onPageChange: (page: number) => void
}

export function InventoryTable({
  response,
  onAdjust,
  onHistory,
  onResetFilters,
  onPageChange,
}: InventoryTableProps) {
  if (response.list.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={PackageSearch}
          title="Tidak ada produk ditemukan"
          description="Tidak ada produk yang cocok dengan pencarian atau filter stok saat ini."
          action={
            <Button size="sm" variant="outline" onClick={onResetFilters}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Filter
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] border-collapse text-left">
          <thead>
            <tr className="border-y border-border bg-muted/40 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Product
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Barcode
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Category
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Current Stock
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Minimum Stock
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Unit
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Stock Status
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right font-medium sm:px-5"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {response.list.map((product) => (
              <InventoryTableRow
                key={product.id}
                product={product}
                onAdjust={onAdjust}
                onHistory={onHistory}
              />
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        page={response.page}
        totalPage={response.total_page}
        total={response.total}
        perPage={response.per_page}
        onPageChange={onPageChange}
      />
    </>
  )
}
