import type { DiscountType } from '@/types/order.types'

export interface CartItem {
  product_id: string
  name: string
  image_url: string
  harga_jual: number
  stok: number
  satuan: string
  aktif: boolean
  jumlah: number
}

export interface CartProductSnapshot {
  name: string
  image_url: string
  harga_jual: number
  stok: number
  satuan: string
  aktif: boolean
}

export interface PosDiscountState {
  type: DiscountType
  value: string
}

export type CheckoutSubmitResult =
  | { ok: true }
  | { ok: false; message: string }

export type PaymentAction = 'complete' | 'sync' | 'cancel'
