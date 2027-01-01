import { CreditCard } from 'lucide-react'
import type { PaymentAction } from '@/components/shared/payment-action-panel/payment-action-panel'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Pagination } from '@/components/shared/pagination/pagination'
import { PaymentTableRow } from '@/features/payments/components/payment-table-row'
import type { PaymentPagedListResponse } from '@/types/order.types'

interface PaymentActionState {
  paymentId: string
  action: PaymentAction
}

interface PaymentTableProps {
  response: PaymentPagedListResponse
  paymentAction: PaymentActionState | null
  onComplete: (paymentId: string) => void
  onSync: (paymentId: string) => void
  onCancel: (paymentId: string) => void
  onPageChange: (page: number) => void
}

export function PaymentTable({
  response,
  paymentAction,
  onComplete,
  onSync,
  onCancel,
  onPageChange,
}: PaymentTableProps) {
  if (response.list.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={CreditCard}
          title="Belum ada pembayaran"
          description="Tidak ada pembayaran yang cocok dengan filter saat ini."
        />
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse text-left">
          <thead>
            <tr className="border-y border-border bg-muted/40 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Payment ID
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Order Reference
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Date
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Method
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Amount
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
            {response.list.map((payment) => (
              <PaymentTableRow
                key={payment.id}
                payment={payment}
                busy={Boolean(paymentAction)}
                loadingAction={
                  paymentAction?.paymentId === payment.id
                    ? paymentAction.action
                    : null
                }
                onComplete={onComplete}
                onSync={onSync}
                onCancel={onCancel}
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
