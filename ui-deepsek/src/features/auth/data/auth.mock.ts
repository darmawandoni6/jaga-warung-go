import type { MockUser } from '@/features/auth/types/auth.types'

// Demo-only session key. No JWT/token is stored in this phase.
export const MOCK_SESSION_STORAGE_KEY = 'jaga-warung-demo-user'

export const MOCK_CREDENTIALS = {
  phone: '081234567890',
  password: 'password123',
} as const

export const MOCK_USER: MockUser = {
  phone: MOCK_CREDENTIALS.phone,
  name: 'Andi Pratama',
  store_name: 'Toko Nusantara',
  store_address: 'Jl. Merdeka No. 12, Bandung',
  store_phone: '0227654321',
  store_logo: '',
  created_at: '2026-10-01T08:00:00Z',
  updated_at: '2026-12-20T09:30:00Z',
}

export function authenticateMockUser(phone: string, password: string) {
  if (
    phone.trim() === MOCK_CREDENTIALS.phone &&
    password.trim() === MOCK_CREDENTIALS.password
  ) {
    return MOCK_USER
  }
  return null
}

export function isMockUser(value: unknown): value is MockUser {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<MockUser>
  return (
    typeof candidate.phone === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.store_name === 'string'
  )
}
