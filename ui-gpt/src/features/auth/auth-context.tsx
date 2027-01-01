import { createContext, useContext } from 'react'
import type { LoginInput, LoginResult, MockUser } from '@/features/auth/types/auth.types'

export interface AuthContextValue {
  user: MockUser | null
  login: (input: LoginInput) => Promise<LoginResult>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
