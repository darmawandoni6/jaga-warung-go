import { useEffect, useState } from 'react'
import type { PaymentAction } from '@/components/shared/payment-action-panel/payment-action-panel'
import {
  cancelPaymentMock,
  completePaymentMock,
  getPaymentsPageMock,
  syncPaymentMock,
} from '@/features/payments/data/payments.source'
import type {
  PaymentListQuery,
  PaymentMutationResult,
  PaymentPagedListResponse,
} from '@/types/order.types'

interface PaymentsState {
  data: PaymentPagedListResponse | null
  isLoading: boolean
  error: string | null
}

interface PaymentActionState {
  paymentId: string
  action: PaymentAction
}

export function usePaymentsPage(query: PaymentListQuery) {
  const [state, setState] = useState<PaymentsState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)
  const [paymentAction, setPaymentAction] =
    useState<PaymentActionState | null>(null)
  const { status, metode, order_id, page, per_page } = query

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getPaymentsPageMock({ status, metode, order_id, page, per_page })
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data pembayaran',
        })
      })

    return () => {
      active = false
    }
  }, [status, metode, order_id, page, per_page, reloadKey])

  const runAction = async (
    action: PaymentAction,
    paymentId: string,
  ): Promise<PaymentMutationResult> => {
    if (paymentAction) {
      return { ok: false, message: 'aksi pembayaran sedang diproses' }
    }
    setPaymentAction({ paymentId, action })
    try {
      const request =
        action === 'complete'
          ? completePaymentMock
          : action === 'sync'
            ? syncPaymentMock
            : cancelPaymentMock
      const result = await request(paymentId)
      if (result.ok) setReloadKey((key) => key + 1)
      return result
    } finally {
      setPaymentAction(null)
    }
  }

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    paymentAction,
    completePayment: (paymentId: string) =>
      runAction('complete', paymentId),
    syncPayment: (paymentId: string) => runAction('sync', paymentId),
    cancelPayment: (paymentId: string) => runAction('cancel', paymentId),
  }
}
