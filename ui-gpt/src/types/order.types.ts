export type OrderStatus = 'draft' | 'pending_payment' | 'paid'
export type DiscountType = 'nominal' | 'percent'
export type PaymentMethod = 'cash' | 'qris'
export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'cancelled'
  | 'expired'
  | 'failed'

export interface OrderItemRecord {
  id: string
  product_id: string
  product_name: string
  jumlah: number
  harga_satuan: number
  subtotal: number
}

export interface OrderRecord {
  id: string
  user_phone: string
  customer_name: string | null
  customer_phone: string | null
  status: OrderStatus
  discount_type: DiscountType
  discount_value: number
  discount_amount: number
  total: number
  paid_at: string | null
  items: OrderItemRecord[]
  created_at: string
  updated_at: string
}

export interface OrderListResponse {
  list: OrderRecord[]
  total: number
  page: number
  per_page: number
  total_page: number
}

export interface OrderListQuery {
  search?: string
  status?: OrderStatus
  page: number
  per_page: number
}

export interface OrderItemInput {
  product_id: string
  jumlah: number
}

export interface OrderInput {
  customer_name?: string | null
  customer_phone?: string | null
  discount_type?: DiscountType
  discount_value?: number
  items: OrderItemInput[]
}

export type OrderMutationField =
  | 'items'
  | 'customer_name'
  | 'customer_phone'
  | 'discount_type'
  | 'discount_value'

export type OrderMutationResult =
  | { ok: true; order: OrderRecord }
  | { ok: false; message: string; field?: OrderMutationField }

export interface PaymentRecord {
  id: string
  order_id: string
  metode: PaymentMethod
  status: PaymentStatus
  jumlah: number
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

export interface PaymentInput {
  metode: PaymentMethod
}

export interface PaymentListResponse {
  list: PaymentRecord[]
  total: number
}

export interface PaymentListQuery {
  status?: PaymentStatus
  metode?: PaymentMethod
  order_id?: string
  page: number
  per_page: number
}

export interface PaymentPagedListResponse {
  list: PaymentRecord[]
  total: number
  page: number
  per_page: number
  total_page: number
}

export type PaymentMutationResult =
  | { ok: true; payment: PaymentRecord; order: OrderRecord }
  | { ok: false; message: string; field?: 'metode' }
