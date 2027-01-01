import { useEffect, useState } from 'react'
import {
  createAdjustmentMock,
  getInventoryAdjustmentsPageMock,
  type InventoryAdjustmentsPageData,
} from '@/features/inventory/data/inventory.source'
import type {
  AdjustmentMutationResult,
  AdjustmentStockInput,
  AdjustmentStockListQuery,
} from '@/types/inventory.types'

interface AdjustmentsState {
  data: InventoryAdjustmentsPageData | null
  isLoading: boolean
  error: string | null
}

export function useInventoryAdjustmentsPage(query: AdjustmentStockListQuery) {
  const [state, setState] = useState<AdjustmentsState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)
  const { product_id, page, per_page } = query

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getInventoryAdjustmentsPageMock({ product_id, page, per_page })
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat riwayat penyesuaian stok',
        })
      })

    return () => {
      active = false
    }
  }, [product_id, page, per_page, reloadKey])

  const saveAdjustment = async (
    input: AdjustmentStockInput,
  ): Promise<AdjustmentMutationResult> => {
    const result = await createAdjustmentMock(input)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    saveAdjustment,
  }
}
