export type DebtStatus = 'active' | 'paid'
export type DebtPaymentMethod = 'cash' | 'qris'
export type DebtPaymentStatus =
  | 'pending'
  | 'paid'
  | 'cancelled'
  | 'expired'
  | 'failed'

export interface DebtPaymentRecord {
  id: string
  debt_id: string
  amount: number
  metode: DebtPaymentMethod
  status: DebtPaymentStatus
  reason: string | null
  gateway_provider: string | null
  gateway_transaction_id: string | null
  gateway_status: string | null
  qr_string: string | null
  qr_image_url: string | null
  expires_at: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface DebtRecord {
  id: string
  user_phone: string
  customer_name: string
  customer_phone: string
  amount: number
  remaining_amount: number
  due_date: string
  reason: string | null
  status: DebtStatus
  is_overdue: boolean
  paid_at: string | null
  payments: DebtPaymentRecord[]
  created_at: string
  updated_at: string
}

export interface DebtListQuery {
  search?: string
  status?: DebtStatus
  page: number
  per_page: number
}

export interface DebtListResponse {
  list: DebtRecord[]
  total: number
  page: number
  per_page: number
  total_page: number
}

export interface DebtSummary {
  total_outstanding: number
  total_created: number
  total_paid: number
}

export interface DebtInput {
  customer_name: string
  customer_phone: string
  amount: number
  due_date: string
  reason?: string | null
}

export type DebtMutationField =
  | 'customer_name'
  | 'customer_phone'
  | 'amount'
  | 'due_date'
  | 'reason'

export type DebtMutationResult =
  | { ok: true; debt: DebtRecord }
  | { ok: false; message: string; field?: DebtMutationField }

export interface DebtPaymentInput {
  amount: number
  metode: DebtPaymentMethod
}

export type DebtPaymentMutationResult =
  | { ok: true; payment: DebtPaymentRecord; debt: DebtRecord }
  | { ok: false; message: string; field?: 'amount' | 'metode' }
