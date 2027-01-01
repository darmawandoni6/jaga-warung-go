export interface UserRecord {
  phone: string
  name: string
  store_name: string
  store_address: string
  store_phone: string
  store_logo: string
  created_at: string
  updated_at: string
}

export interface UserLoginInput {
  phone: string
  password: string
}

export type UserLoginResult =
  | { success: true; user: UserRecord }
  | { success: false; message: string }

export interface UpdateProfileInput {
  name: string
}

export interface UpdateStoreSettingsInput {
  store_name: string
  store_address: string
  store_phone: string
  store_logo: string
}

export type UserMutationField =
  | 'name'
  | 'store_name'
  | 'store_address'
  | 'store_phone'
  | 'store_logo'

export type UserMutationResult =
  | { ok: true; user: UserRecord }
  | { ok: false; message: string; field?: UserMutationField }
