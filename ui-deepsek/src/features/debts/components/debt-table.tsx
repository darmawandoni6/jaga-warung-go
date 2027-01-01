import { HandCoins, Plus } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Pagination } from '@/components/shared/pagination/pagination'
import { Button } from '@/components/ui/button'
import { DebtTableRow } from '@/features/debts/components/debt-table-row'
import type { DebtListResponse } from '@/types/debt.types'

interface DebtTableProps {
  response: DebtListResponse
  onPageChange: (page: number) => void
  onCreate: () => void
}

export function DebtTable({
  response,
  onPageChange,
  onCreate,
}: DebtTableProps) {
  if (response.list.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={HandCoins}
          title="Belum ada kasbon"
          description="Tidak ada kasbon yang cocok dengan pencarian atau filter saat ini."
          action={
            <Button size="sm" onClick={onCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Debt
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
                Customer Name
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Customer Phone
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Amount
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Remaining Balance
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Due Date
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                Overdue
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
            {response.list.map((debt) => (
              <DebtTableRow key={debt.id} debt={debt} />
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
