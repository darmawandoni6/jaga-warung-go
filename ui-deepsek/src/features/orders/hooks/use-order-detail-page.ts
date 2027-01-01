import { useEffect, useState } from 'react'
import {
  cancelPaymentMock,
  completePaymentMock,
  getOrderDetailMock,
  syncPaymentMock,
  type OrderDetailPageData,
} from '@/features/orders/data/orders.source'
import type { PaymentMutationResult } from '@/types/order.types'

interface OrderDetailState {
  data: OrderDetailPageData | null
  isLoading: boolean
  error: string | null
}

export function useOrderDetailPage(orderId: string) {
  const [state, setState] = useState<OrderDetailState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getOrderDetailMock(orderId)
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat detail order',
        })
      })

    return () => {
      active = false
    }
  }, [orderId, reloadKey])

  const applyPaymentResult = (result: PaymentMutationResult) => {
    if (result.ok) {
      setState((current) => {
        if (!current.data?.order) return current
        return {
          ...current,
          data: {
            order: result.order,
            payments: {
              list: current.data.payments.list.map((payment) =>
                payment.id === result.payment.id
                  ? result.payment
                  : payment,
              ),
              total: current.data.payments.total,
            },
          },
        }
      })
    }
    return result
  }

  const completePayment = async (paymentId: string) =>
    applyPaymentResult(await completePaymentMock(paymentId))

  const syncPayment = async (paymentId: string) =>
    applyPaymentResult(await syncPaymentMock(paymentId))

  const cancelPayment = async (paymentId: string) =>
    applyPaymentResult(await cancelPaymentMock(paymentId))

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    completePayment,
    syncPayment,
    cancelPayment,
  }
}
