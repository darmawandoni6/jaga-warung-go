import type { UserRecord } from '@/types/user.types'

export type MockUser = UserRecord
export interface LoginInput { phone: string; password: string }
export type LoginResult = { success: true } | { success: false; message: string }
