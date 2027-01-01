import { PackageSearch, Plus } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Pagination } from '@/components/shared/pagination/pagination'
import { Button } from '@/components/ui/button'
import { ProductTableRow } from '@/features/products/components/product-table-row'
import type {
  ProductListResponse,
  ProductRecord,
} from '@/types/catalog.types'

interface ProductTableProps {
  response: ProductListResponse
  highlightId?: string
  onEdit: (product: ProductRecord) => void
  onDeleteRequest: (product: ProductRecord) => void
  onAdd: () => void
  onPageChange: (page: number) => void
}

export function ProductTable({
  response,
  highlightId,
  onEdit,
  onDeleteRequest,
  onAdd,
  onPageChange,
}: ProductTableProps) {
  if (response.list.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={PackageSearch}
          title="Belum ada produk"
          description="Tidak ada produk yang cocok dengan pencarian atau filter saat ini."
          action={
            <Button size="sm" onClick={onAdd}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Product
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse text-left">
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
                Cost Price
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Selling Price
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Stock
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Status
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
              <ProductTableRow
                key={product.id}
                product={product}
                highlighted={product.id === highlightId}
                onEdit={onEdit}
                onDeleteRequest={onDeleteRequest}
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
