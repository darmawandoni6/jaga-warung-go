import { useState, type ReactNode } from 'react'
import { AuthContext } from '@/features/auth/auth-context'
import {
  authenticateMockUser,
  isMockUser,
  MOCK_SESSION_STORAGE_KEY,
} from '@/features/auth/data/auth.mock'
import type {
  LoginInput,
  LoginResult,
  MockUser,
} from '@/features/auth/types/auth.types'

function readStoredMockUser(): MockUser | null {
  try {
    const raw = window.sessionStorage.getItem(MOCK_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isMockUser(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(readStoredMockUser)

  async function login(input: LoginInput): Promise<LoginResult> {
    await new Promise((resolve) => window.setTimeout(resolve, 600))
    const matchedUser = authenticateMockUser(input.phone, input.password)
    if (!matchedUser) {
      return { success: false, message: 'nomor telepon atau password salah' }
    }
    setUser(matchedUser)
    try {
      window.sessionStorage.setItem(
        MOCK_SESSION_STORAGE_KEY,
        JSON.stringify(matchedUser),
      )
    } catch {
      // Demo session still works in memory when storage is unavailable.
    }
    return { success: true }
  }

  function logout() {
    setUser(null)
    try {
      window.sessionStorage.removeItem(MOCK_SESSION_STORAGE_KEY)
    } catch {
      // Ignore storage errors in the demo flow.
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
