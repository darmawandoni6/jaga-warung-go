import { useEffect, useState } from 'react'
import {
  getProfileMockData,
  updateStoreSettingsMockData,
} from '@/features/users/data/users.source'
import type {
  UpdateStoreSettingsInput,
  UserMutationResult,
  UserRecord,
} from '@/types/user.types'

interface StoreSettingsState {
  profile: UserRecord | null
  isLoading: boolean
  error: string | null
}

export function useStoreSettingsPage() {
  const [state, setState] = useState<StoreSettingsState>({
    profile: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setState((current) => ({
      profile: current.profile,
      isLoading: true,
      error: null,
    }))

    getProfileMockData()
      .then((profile) => {
        if (!active) return
        setState({ profile, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          profile: null,
          isLoading: false,
          error: 'Gagal memuat pengaturan toko',
        })
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const saveStoreSettings = async (
    input: UpdateStoreSettingsInput,
  ): Promise<UserMutationResult> => {
    const result = await updateStoreSettingsMockData(input)
    if (result.ok) {
      setState((current) => ({
        ...current,
        profile: result.user,
        error: null,
      }))
    }
    return result
  }

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    saveStoreSettings,
  }
}
