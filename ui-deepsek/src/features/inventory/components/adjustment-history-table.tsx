import { History } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Pagination } from '@/components/shared/pagination/pagination'
import { AdjustmentHistoryRow } from '@/features/inventory/components/adjustment-history-row'
import type { ProductRecord } from '@/types/catalog.types'
import type { AdjustmentStockListResponse } from '@/types/inventory.types'

interface AdjustmentHistoryTableProps {
  response: AdjustmentStockListResponse
  products: ProductRecord[]
  onPageChange: (page: number) => void
}

export function AdjustmentHistoryTable({
  response,
  products,
  onPageChange,
}: AdjustmentHistoryTableProps) {
  if (response.list.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={History}
          title="Belum ada riwayat penyesuaian"
          description="Penyesuaian stok yang disimpan akan muncul di sini."
        />
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1160px] border-collapse text-left">
          <thead>
            <tr className="border-y border-border bg-muted/40 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Date
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Product
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Adjustment Type
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Quantity
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Beginning Stock
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Resulting Stock
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Reason
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Reference
              </th>
            </tr>
          </thead>
          <tbody>
            {response.list.map((adjustment) => (
              <AdjustmentHistoryRow
                key={adjustment.id}
                adjustment={adjustment}
                product={products.find(
                  (item) => item.id === adjustment.product_id,
                )}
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
