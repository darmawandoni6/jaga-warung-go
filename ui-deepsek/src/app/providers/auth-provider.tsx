import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from '@/features/auth/auth-context'
import type {
  LoginInput,
  LoginResult,
  MockUser,
} from '@/features/auth/types/auth.types'
import {
  loginMockUser,
  logoutMockUser,
  readStoredMockUser,
  subscribeUser,
} from '@/lib/user-store'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(readStoredMockUser)

  useEffect(() => subscribeUser(setUser), [])

  async function login(input: LoginInput): Promise<LoginResult> {
    await new Promise((resolve) => window.setTimeout(resolve, 600))
    const result = loginMockUser(input)
    if (!result.success) {
      return { success: false, message: result.message }
    }
    setUser(result.user)
    return { success: true }
  }

  function logout() {
    logoutMockUser()
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
