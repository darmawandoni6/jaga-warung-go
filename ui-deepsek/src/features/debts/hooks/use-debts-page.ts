import { useEffect, useState } from 'react'
import {
  createDebtMock,
  getDebtsPageMock,
  type DebtsPageData,
} from '@/features/debts/data/debts.source'
import type {
  DebtInput,
  DebtListQuery,
  DebtMutationResult,
} from '@/types/debt.types'

interface DebtsState {
  data: DebtsPageData | null
  isLoading: boolean
  error: string | null
}

export function useDebtsPage(query: DebtListQuery) {
  const [state, setState] = useState<DebtsState>({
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

    getDebtsPageMock({ search, status, page, per_page })
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data kasbon',
        })
      })

    return () => {
      active = false
    }
  }, [search, status, page, per_page, reloadKey])

  const saveDebt = async (input: DebtInput): Promise<DebtMutationResult> => {
    const result = await createDebtMock(input)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    createDebt: saveDebt,
  }
}
