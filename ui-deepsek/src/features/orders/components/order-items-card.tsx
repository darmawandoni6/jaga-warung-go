import { PackageX } from 'lucide-react'
import { CurrencyDisplay } from '@/components/shared/currency-display/currency-display'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Card } from '@/components/ui/card'
import { formatNumber } from '@/lib/format'
import type { OrderRecord } from '@/types/order.types'

interface OrderItemsCardProps {
  order: OrderRecord
}

export function OrderItemsCard({ order }: OrderItemsCardProps) {
  const totalQuantity = order.items.reduce((sum, item) => sum + item.jumlah, 0)

  return (
    <Card
      title="Item Order"
      description={`${order.items.length} jenis item • ${formatNumber(totalQuantity)} total jumlah`}
      contentClassName="p-0 sm:p-0"
    >
      {order.items.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={PackageX}
            title="Order tidak memiliki item"
            description="Belum ada item produk pada order ini."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-y border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                  Product
                </th>
                <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                  Quantity
                </th>
                <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                  Unit Price
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-medium sm:px-5"
                >
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border/70 last:border-b-0"
                >
                  <td className="px-4 py-3.5 text-sm font-medium text-foreground sm:px-5">
                    {item.product_name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[13px] tabular-nums text-foreground sm:px-5">
                    {formatNumber(item.jumlah)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-foreground sm:px-5">
                    <CurrencyDisplay value={item.harga_satuan} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-[13px] font-medium text-foreground sm:px-5">
                    <CurrencyDisplay value={item.subtotal} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
