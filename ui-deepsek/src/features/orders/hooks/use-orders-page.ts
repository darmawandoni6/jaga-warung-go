import { useEffect, useState } from 'react'
import { getOrdersPageMock } from '@/features/orders/data/orders.source'
import type {
  OrderListQuery,
  OrderListResponse,
} from '@/types/order.types'

interface OrdersState {
  data: OrderListResponse | null
  isLoading: boolean
  error: string | null
}

export function useOrdersPage(query: OrderListQuery) {
  const [state, setState] = useState<OrdersState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)
  const { search, status, page, per_page } = query

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getOrdersPageMock({ search, status, page, per_page })
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data order',
        })
      })

    return () => {
      active = false
    }
  }, [search, status, page, per_page, reloadKey])

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
  }
}
