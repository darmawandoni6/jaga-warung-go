import { useEffect, useState } from 'react'
import {
  cancelPaymentMock,
  completePaymentMock,
  createOrderMock,
  createPaymentMock,
  getPosPageMock,
  syncPaymentMock,
  updateOrderMock,
  type PosPageData,
} from '@/features/orders/data/orders.source'

interface PosState {
  data: PosPageData | null
  isLoading: boolean
  error: string | null
}

export function usePosPage(editOrderId?: string) {
  const [state, setState] = useState<PosState>({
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

    getPosPageMock(editOrderId)
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data kasir',
        })
      })

    return () => {
      active = false
    }
  }, [editOrderId, reloadKey])

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    createOrder: createOrderMock,
    updateOrder: updateOrderMock,
    createPayment: createPaymentMock,
    completePayment: completePaymentMock,
    syncPayment: syncPaymentMock,
    cancelPayment: cancelPaymentMock,
  }
}
