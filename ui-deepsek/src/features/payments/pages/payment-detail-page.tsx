import { ArrowLeft, CreditCard, ReceiptText } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PaymentDetailCard } from '@/features/payments/components/payment-detail-card'
import { PaymentsSkeleton } from '@/features/payments/components/payments-skeleton'
import { usePaymentDetailPage } from '@/features/payments/hooks/use-payment-detail-page'
import { useToast } from '@/hooks/use-toast'
import {
  formatOrderReference,
  formatPaymentReference,
} from '@/lib/order-status'

export function PaymentDetailPage() {
  const { id = '' } = useParams()
  const { toast } = useToast()
  const {
    data,
    isLoading,
    error,
    retry,
    paymentAction,
    completePayment,
    syncPayment,
    cancelPayment,
  } = usePaymentDetailPage(id)

  const payment = data?.payment ?? null
  const order = data?.order ?? null

  const handlePaymentAction = async (
    action: 'complete' | 'sync' | 'cancel',
    paymentId: string,
  ) => {
    if (paymentAction) return
    const request =
      action === 'complete'
        ? completePayment
        : action === 'sync'
          ? syncPayment
          : cancelPayment
    const result = await request(paymentId)
    if (!result.ok) {
      toast({
        title: 'Gagal memproses pembayaran',
        description: result.message,
        variant: 'destructive',
      })
      return
    }

    const paymentRef = formatPaymentReference(result.payment.id)
    const orderRef = formatOrderReference(result.order.id)
    if (action === 'complete') {
      toast({
        title: 'Pembayaran tunai berhasil diselesaikan',
        description: `Pembayaran ${paymentRef} untuk order ${orderRef} telah lunas.`,
        variant: 'success',
      })
    } else if (action === 'sync') {
      toast({
        title: 'Status pembayaran QRIS diperbarui',
        description: `Pembayaran QRIS ${paymentRef} untuk order ${orderRef} berhasil diselesaikan.`,
        variant: 'success',
      })
    } else {
      toast({
        title: 'Pembayaran berhasil dibatalkan',
        description: `Order ${orderRef} kembali berstatus draft dan dapat dibayar ulang.`,
      })
    }
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Payment Detail"
        description={
          payment
            ? `Referensi ${formatPaymentReference(payment.id)}`
            : 'Detail pembayaran order dan aksi yang tersedia.'
        }
        actions={
          <>
            <Link
              to="/payments"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Payments
            </Link>
            {payment ? (
              <Link
                to={`/orders/${payment.order_id}`}
                className={buttonVariants({ size: 'sm' })}
              >
                <ReceiptText className="h-4 w-4" aria-hidden="true" />
                Lihat Order
              </Link>
            ) : null}
          </>
        }
      />

      {isLoading ? <PaymentsSkeleton variant="detail" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && !payment ? (
        <Card>
          <EmptyState
            icon={CreditCard}
            title="Pembayaran tidak ditemukan"
            description="Pembayaran dengan ID tersebut tidak ditemukan pada data dummy lokal."
            action={
              <Link
                to="/payments"
                className={buttonVariants({ size: 'sm' })}
              >
                Kembali ke Payments
              </Link>
            }
          />
        </Card>
      ) : null}

      {!isLoading && !error && payment ? (
        <PaymentDetailCard
          payment={payment}
          order={order}
          loadingAction={paymentAction}
          onComplete={() =>
            void handlePaymentAction('complete', payment.id)
          }
          onSync={() => void handlePaymentAction('sync', payment.id)}
          onCancel={() => void handlePaymentAction('cancel', payment.id)}
        />
      ) : null}
    </div>
  )
}
