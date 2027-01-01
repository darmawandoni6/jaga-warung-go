import { useEffect, useState } from 'react'
import {
  getInventoryPageMock,
  type InventoryPageData,
} from '@/features/inventory/data/inventory.source'
import type { InventoryProductQuery } from '@/types/inventory.types'

interface InventoryState {
  data: InventoryPageData | null
  isLoading: boolean
  error: string | null
}

export function useInventoryPage(query: InventoryProductQuery) {
  const [state, setState] = useState<InventoryState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  const { search, category_id, status, page, per_page } = query

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getInventoryPageMock({
      search,
      category_id,
      status,
      page,
      per_page,
    })
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data stok',
        })
      })

    return () => {
      active = false
    }
  }, [search, category_id, status, page, per_page, reloadKey])

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
  }
}
