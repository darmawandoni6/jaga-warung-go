import type {
  UpdateProfileInput,
  UpdateStoreSettingsInput,
  UserLoginInput,
  UserLoginResult,
  UserMutationResult,
  UserRecord,
} from '@/types/user.types'

// Demo-only session key. No JWT/token is stored in this phase.
export const MOCK_SESSION_STORAGE_KEY = 'jaga-warung-demo-user'

export const MOCK_CREDENTIALS = {
  phone: '081234567890',
  password: 'password123',
} as const

export const MOCK_USER: UserRecord = {
  phone: MOCK_CREDENTIALS.phone,
  name: 'Andi Pratama',
  store_name: 'Toko Nusantara',
  store_address: 'Jl. Merdeka No. 12, Bandung',
  store_phone: '0227654321',
  store_logo: '',
  created_at: '2026-10-01T08:00:00Z',
  updated_at: '2026-12-20T09:30:00Z',
}

function cloneUser(user: UserRecord): UserRecord {
  return { ...user }
}

function isUserRecord(value: unknown): value is UserRecord {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<UserRecord>
  return (
    typeof candidate.phone === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.store_name === 'string' &&
    typeof candidate.store_address === 'string' &&
    typeof candidate.store_phone === 'string' &&
    typeof candidate.store_logo === 'string' &&
    typeof candidate.created_at === 'string' &&
    typeof candidate.updated_at === 'string'
  )
}

function readStoredUser(): UserRecord | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(MOCK_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isUserRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeStoredUser(user: UserRecord | null) {
  if (typeof window === 'undefined') return
  try {
    if (user) {
      window.sessionStorage.setItem(
        MOCK_SESSION_STORAGE_KEY,
        JSON.stringify(user),
      )
    } else {
      window.sessionStorage.removeItem(MOCK_SESSION_STORAGE_KEY)
    }
  } catch {
    // Demo session still works in memory when storage is unavailable.
  }
}

export const readStoredMockUser = readStoredUser

type UserListener = (user: UserRecord | null) => void
const listeners = new Set<UserListener>()
let stateUser: UserRecord | null | undefined

function getStateUser(): UserRecord | null {
  if (stateUser === undefined) {
    stateUser = readStoredUser() ?? cloneUser(MOCK_USER)
  }
  return stateUser
}

function setStateUser(user: UserRecord | null) {
  stateUser = user
  writeStoredUser(user)
  for (const listener of listeners) listener(user ? cloneUser(user) : null)
}

export function subscribeUser(listener: UserListener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function loginMockUser(input: UserLoginInput): UserLoginResult {
  if (
    input.phone.trim() !== MOCK_CREDENTIALS.phone ||
    input.password.trim() !== MOCK_CREDENTIALS.password
  ) {
    return { success: false, message: 'nomor telepon atau password salah' }
  }
  const user = cloneUser(getStateUser() ?? MOCK_USER)
  setStateUser(user)
  return { success: true, user }
}

export function logoutMockUser() {
  setStateUser(null)
}

export function getProfileMock(): UserRecord | null {
  const user = getStateUser()
  return user ? cloneUser(user) : null
}

export function updateProfileMock(
  input: UpdateProfileInput,
): UserMutationResult {
  const user = getStateUser()
  if (!user) return { ok: false, message: 'pengguna tidak ditemukan' }

  const name = input.name.trim()
  if (!name) {
    return { ok: false, field: 'name', message: 'nama wajib diisi' }
  }
  if (name.length > 100) {
    return {
      ok: false,
      field: 'name',
      message: 'nama maksimal 100 karakter',
    }
  }

  const updated: UserRecord = {
    ...user,
    name,
    updated_at: new Date().toISOString(),
  }
  setStateUser(updated)
  return { ok: true, user: cloneUser(updated) }
}

export function updateStoreSettingsMock(
  input: UpdateStoreSettingsInput,
): UserMutationResult {
  const user = getStateUser()
  if (!user) return { ok: false, message: 'pengguna tidak ditemukan' }

  const storeName = input.store_name.trim()
  if (!storeName) {
    return {
      ok: false,
      field: 'store_name',
      message: 'nama toko wajib diisi',
    }
  }
  if (storeName.length > 100) {
    return {
      ok: false,
      field: 'store_name',
      message: 'nama toko maksimal 100 karakter',
    }
  }

  const storePhone = input.store_phone.trim()
  if (storePhone.length > 15) {
    return {
      ok: false,
      field: 'store_phone',
      message: 'telepon toko maksimal 15 karakter',
    }
  }

  const updated: UserRecord = {
    ...user,
    store_name: storeName,
    store_address: input.store_address.trim(),
    store_phone: storePhone,
    store_logo: input.store_logo.trim(),
    updated_at: new Date().toISOString(),
  }
  setStateUser(updated)
  return { ok: true, user: cloneUser(updated) }
}
