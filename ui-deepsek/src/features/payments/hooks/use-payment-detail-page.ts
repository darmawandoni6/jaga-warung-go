import { useEffect, useState } from 'react'
import type { PaymentAction } from '@/components/shared/payment-action-panel/payment-action-panel'
import {
  cancelPaymentMock,
  completePaymentMock,
  getPaymentDetailMock,
  syncPaymentMock,
  type PaymentDetailPageData,
} from '@/features/payments/data/payments.source'
import type { PaymentMutationResult } from '@/types/order.types'

interface PaymentDetailState {
  data: PaymentDetailPageData | null
  isLoading: boolean
  error: string | null
}

export function usePaymentDetailPage(paymentId: string) {
  const [state, setState] = useState<PaymentDetailState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [paymentAction, setPaymentAction] = useState<PaymentAction | null>(null)

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getPaymentDetailMock(paymentId)
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat detail pembayaran',
        })
      })

    return () => {
      active = false
    }
  }, [paymentId, reloadKey])

  const runAction = async (
    action: PaymentAction,
    targetPaymentId: string,
    request: (id: string) => Promise<PaymentMutationResult>,
  ): Promise<PaymentMutationResult> => {
    if (paymentAction) {
      return { ok: false, message: 'aksi pembayaran sedang diproses' }
    }
    setPaymentAction(action)
    try {
      const result = await request(targetPaymentId)
      if (result.ok) {
        setState((current) =>
          current.data
            ? {
                ...current,
                data: {
                  payment: result.payment,
                  order: result.order,
                },
              }
            : current,
        )
      }
      return result
    } finally {
      setPaymentAction(null)
    }
  }

  return {
    ...state,
    paymentAction,
    retry: () => setReloadKey((key) => key + 1),
    completePayment: (targetPaymentId: string) =>
      runAction('complete', targetPaymentId, completePaymentMock),
    syncPayment: (targetPaymentId: string) =>
      runAction('sync', targetPaymentId, syncPaymentMock),
    cancelPayment: (targetPaymentId: string) =>
      runAction('cancel', targetPaymentId, cancelPaymentMock),
  }
}
