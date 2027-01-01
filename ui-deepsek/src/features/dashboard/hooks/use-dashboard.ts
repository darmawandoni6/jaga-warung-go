import { useEffect, useState } from 'react'
import { mapDashboardResponse } from '@/features/dashboard/data/dashboard.mapper'
import { getDashboardSummaryMock } from '@/features/dashboard/data/dashboard.source'
import type { DashboardViewData } from '@/features/dashboard/types/dashboard.types'

interface DashboardParams {
  from: string
  to: string
}

interface DashboardState {
  data: DashboardViewData | null
  isLoading: boolean
  error: string | null
}

export function useDashboard({ from, to }: DashboardParams) {
  const [state, setState] = useState<DashboardState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    if (!from || !to) {
      setState({
        data: null,
        isLoading: false,
        error: 'Tanggal periode tidak lengkap',
      })
      return () => {
        active = false
      }
    }

    if (from > to) {
      setState({
        data: null,
        isLoading: false,
        error: 'Tanggal mulai tidak boleh setelah tanggal selesai',
      })
      return () => {
        active = false
      }
    }

    setState({ data: null, isLoading: true, error: null })

    getDashboardSummaryMock({ from, to })
      .then((response) => {
        if (!active) return
        setState({
          data: mapDashboardResponse(response),
          isLoading: false,
          error: null,
        })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat ringkasan dashboard',
        })
      })

    return () => {
      active = false
    }
  }, [from, to, reloadKey])

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
  }
}
