import { Plus, ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Pagination } from '@/components/shared/pagination/pagination'
import { buttonVariants } from '@/components/ui/button'
import { OrderTableRow } from '@/features/orders/components/order-table-row'
import type { OrderListResponse } from '@/types/order.types'

interface OrderTableProps {
  response: OrderListResponse
  onPageChange: (page: number) => void
}

export function OrderTable({ response, onPageChange }: OrderTableProps) {
  if (response.list.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={ReceiptText}
          title="Belum ada order"
          description="Tidak ada order yang cocok dengan pencarian atau filter saat ini."
          action={
            <Link
              to="/orders/new"
              className={buttonVariants({ size: 'sm' })}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Order
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-y border-border bg-muted/40 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Order ID
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Customer
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Date
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Item Count
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Total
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
            {response.list.map((order) => (
              <OrderTableRow key={order.id} order={order} />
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
