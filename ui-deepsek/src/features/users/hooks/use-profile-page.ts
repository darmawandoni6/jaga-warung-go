import { useEffect, useState } from 'react'
import {
  getProfileMockData,
  updateProfileMockData,
} from '@/features/users/data/users.source'
import type {
  UpdateProfileInput,
  UserMutationResult,
  UserRecord,
} from '@/types/user.types'

interface ProfileState {
  profile: UserRecord | null
  isLoading: boolean
  error: string | null
}

export function useProfilePage() {
  const [state, setState] = useState<ProfileState>({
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
          error: 'Gagal memuat profil pengguna',
        })
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const saveProfile = async (
    input: UpdateProfileInput,
  ): Promise<UserMutationResult> => {
    const result = await updateProfileMockData(input)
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
    saveProfile,
  }
}
