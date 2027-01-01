export interface MockUser {
  phone: string
  name: string
  store_name: string
  store_address: string
  store_phone: string
  store_logo: string
  created_at: string
  updated_at: string
}

export interface LoginInput {
  phone: string
  password: string
}

export type LoginResult =
  | { success: true }
  | { success: false; message: string }

export interface AuthContextValue {
  user: MockUser | null
  login: (input: LoginInput) => Promise<LoginResult>
  logout: () => void
}
