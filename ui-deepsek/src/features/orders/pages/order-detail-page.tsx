import { ArrowLeft, Pencil, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { OrderItemsCard } from '@/features/orders/components/order-items-card'
import { OrdersSkeleton } from '@/features/orders/components/orders-skeleton'
import { OrderPaymentHistory } from '@/features/orders/components/order-payment-history'
import { OrderSummaryCard } from '@/features/orders/components/order-summary-card'
import { PaymentActionPanel } from '@/features/orders/components/payment-action-panel'
import { useOrderDetailPage } from '@/features/orders/hooks/use-order-detail-page'
import { formatOrderReference } from '@/features/orders/lib/status'
import type { PaymentAction } from '@/features/orders/types/order-ui.types'
import { useToast } from '@/hooks/use-toast'

export function OrderDetailPage() {
  const { id = '' } = useParams()
  const { toast } = useToast()
  const [paymentAction, setPaymentAction] = useState<PaymentAction | null>(
    null,
  )
  const {
    data,
    isLoading,
    error,
    retry,
    completePayment,
    syncPayment,
    cancelPayment,
  } = useOrderDetailPage(id)

  const order = data?.order ?? null
  const payments = data?.payments.list ?? []
  const pendingPayment =
    payments.find((payment) => payment.status === 'pending') ?? null

  const handleCompletePayment = async (paymentId: string) => {
    if (paymentAction) return
    setPaymentAction('complete')
    try {
      const result = await completePayment(paymentId)
      if (!result.ok) {
        toast({
          title: 'Gagal memproses pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: 'Pembayaran tunai berhasil diselesaikan',
        description: `Order ${formatOrderReference(result.order.id)} telah lunas.`,
        variant: 'success',
      })
    } finally {
      setPaymentAction(null)
    }
  }

  const handleSyncPayment = async (paymentId: string) => {
    if (paymentAction) return
    setPaymentAction('sync')
    try {
      const result = await syncPayment(paymentId)
      if (!result.ok) {
        toast({
          title: 'Gagal memproses pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: 'Status pembayaran QRIS diperbarui',
        description: `Pembayaran QRIS order ${formatOrderReference(result.order.id)} berhasil diselesaikan.`,
        variant: 'success',
      })
    } finally {
      setPaymentAction(null)
    }
  }

  const handleCancelPayment = async (paymentId: string) => {
    if (paymentAction) return
    setPaymentAction('cancel')
    try {
      const result = await cancelPayment(paymentId)
      if (!result.ok) {
        toast({
          title: 'Gagal memproses pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: 'Pembayaran berhasil dibatalkan',
        description:
          'Order kembali berstatus draft dan dapat diedit atau dibayar ulang.',
      })
    } finally {
      setPaymentAction(null)
    }
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Order Detail"
        description={
          order
            ? `Referensi ${formatOrderReference(order.id)}`
            : 'Detail order, item, diskon, dan pembayaran terkait.'
        }
        actions={
          <>
            <Link
              to="/orders"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Orders
            </Link>
            {order?.status === 'draft' ? (
              <Link
                to={`/orders/new?edit=${order.id}`}
                className={buttonVariants({ size: 'sm' })}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit Draft
              </Link>
            ) : null}
          </>
        }
      />

      {isLoading ? <OrdersSkeleton variant="detail" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && !order ? (
        <Card>
          <EmptyState
            icon={ReceiptText}
            title="Order tidak ditemukan"
            description="Order dengan ID tersebut tidak ditemukan pada data dummy lokal."
            action={
              <Link
                to="/orders"
                className={buttonVariants({ size: 'sm' })}
              >
                Kembali ke Orders
              </Link>
            }
          />
        </Card>
      ) : null}

      {!isLoading && !error && order ? (
        <div className="space-y-5">
          <OrderSummaryCard order={order} />

          {pendingPayment ? (
            <Card
              title="Pembayaran Menunggu"
              description="Selesaikan atau batalkan pembayaran order ini."
            >
              <PaymentActionPanel
                payment={pendingPayment}
                loadingAction={paymentAction}
                onComplete={() =>
                  void handleCompletePayment(pendingPayment.id)
                }
                onSync={() => void handleSyncPayment(pendingPayment.id)}
                onCancel={() => void handleCancelPayment(pendingPayment.id)}
              />
            </Card>
          ) : null}

          <OrderItemsCard order={order} />
          <OrderPaymentHistory payments={payments} />
        </div>
      ) : null}
    </div>
  )
}
