import { useEffect, useState } from 'react'
import {
  cancelDebtPaymentMock,
  createDebtPaymentMock,
  getDebtDetailMock,
  syncDebtPaymentMock,
  type DebtDetailPageData,
} from '@/features/debts/data/debts.source'
import type {
  DebtPaymentInput,
  DebtPaymentMutationResult,
} from '@/types/debt.types'

interface DebtDetailState {
  data: DebtDetailPageData | null
  isLoading: boolean
  error: string | null
}

export function useDebtDetailPage(debtId: string) {
  const [state, setState] = useState<DebtDetailState>({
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

    getDebtDetailMock(debtId)
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat detail kasbon',
        })
      })

    return () => {
      active = false
    }
  }, [debtId, reloadKey])

  const applyResult = (result: DebtPaymentMutationResult) => {
    if (result.ok) {
      setState((current) =>
        current.data
          ? {
              ...current,
              data: { debt: result.debt },
            }
          : current,
      )
    }
    return result
  }

  const createPayment = async (
    targetDebtId: string,
    input: DebtPaymentInput,
  ) =>
    applyResult(await createDebtPaymentMock(targetDebtId, input))

  const syncPayment = async (targetDebtId: string, paymentId: string) =>
    applyResult(await syncDebtPaymentMock(targetDebtId, paymentId))

  const cancelPayment = async (targetDebtId: string, paymentId: string) =>
    applyResult(await cancelDebtPaymentMock(targetDebtId, paymentId))

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    createPayment,
    syncPayment,
    cancelPayment,
  }
}
