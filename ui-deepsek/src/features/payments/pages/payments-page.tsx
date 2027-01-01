import { useEffect, useState } from 'react'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import type { PaymentAction } from '@/components/shared/payment-action-panel/payment-action-panel'
import { Card } from '@/components/ui/card'
import { PaymentFilters } from '@/features/payments/components/payment-filters'
import { PaymentTable } from '@/features/payments/components/payment-table'
import { PaymentsSkeleton } from '@/features/payments/components/payments-skeleton'
import { usePaymentsPage } from '@/features/payments/hooks/use-payments-page'
import { useToast } from '@/hooks/use-toast'
import {
  formatOrderReference,
  formatPaymentReference,
} from '@/lib/order-status'
import type { PaymentMethod, PaymentStatus } from '@/types/order.types'

const PAGE_SIZE = 10

export function PaymentsPage() {
  const { toast } = useToast()
  const [status, setStatus] = useState<PaymentStatus | ''>('')
  const [metode, setMetode] = useState<PaymentMethod | ''>('')
  const [orderIdInput, setOrderIdInput] = useState('')
  const [orderId, setOrderId] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOrderId(orderIdInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [orderIdInput])

  const {
    data,
    isLoading,
    error,
    retry,
    paymentAction,
    completePayment,
    syncPayment,
    cancelPayment,
  } = usePaymentsPage({
    status: status || undefined,
    metode: metode || undefined,
    order_id: orderId || undefined,
    page,
    per_page: PAGE_SIZE,
  })

  useEffect(() => {
    if (!data || isLoading) return
    const maxPage = Math.max(data.total_page, 1)
    if (page > maxPage) setPage(maxPage)
  }, [data, isLoading, page])

  const handleStatusChange = (value: PaymentStatus | '') => {
    setStatus(value)
    setPage(1)
  }

  const handleMetodeChange = (value: PaymentMethod | '') => {
    setMetode(value)
    setPage(1)
  }

  const handlePaymentAction = async (
    action: PaymentAction,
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
        title="Payments"
        description="Daftar pembayaran order pelanggan."
      />

      {isLoading ? <PaymentsSkeleton variant="list" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <Card
          title="Payment List"
          description={`${data.total} pembayaran ditemukan`}
          contentClassName="p-0 sm:p-0"
        >
          <div className="border-b border-border p-4 sm:p-5">
            <PaymentFilters
              status={status}
              onStatusChange={handleStatusChange}
              metode={metode}
              onMetodeChange={handleMetodeChange}
              orderId={orderIdInput}
              onOrderIdChange={setOrderIdInput}
            />
          </div>
          <PaymentTable
            response={data}
            paymentAction={paymentAction}
            onComplete={(paymentId) =>
              void handlePaymentAction('complete', paymentId)
            }
            onSync={(paymentId) =>
              void handlePaymentAction('sync', paymentId)
            }
            onCancel={(paymentId) =>
              void handlePaymentAction('cancel', paymentId)
            }
            onPageChange={setPage}
          />
        </Card>
      ) : null}
    </div>
  )
}
