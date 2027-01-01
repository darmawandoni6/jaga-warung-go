import type { ProductRecord } from '@/types/catalog.types'

export type AdjustmentType = 'masuk' | 'keluar'
export type InventoryStockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export interface AdjustmentStockRecord {
  id: string
  product_id: string
  jumlah: number
  stok_awal: number
  stok_akhir: number
  jenis: AdjustmentType
  alasan: string
  reference_type: string | null
  reference_id: string | null
  created_at: string
  updated_at: string
}

export interface AdjustmentStockListResponse {
  list: AdjustmentStockRecord[]
  total: number
  page: number
  per_page: number
  total_page: number
}

export interface AdjustmentStockListQuery {
  product_id?: string
  page: number
  per_page: number
}

export interface AdjustmentStockInput {
  product_id: string
  jumlah: number
  jenis: AdjustmentType
  alasan: string
}

export interface InventoryProductQuery {
  search?: string
  category_id?: string
  status?: InventoryStockStatus
  page: number
  per_page: number
}

export interface InventoryProductListResponse {
  list: ProductRecord[]
  total: number
  page: number
  per_page: number
  total_page: number
}

export interface InventorySummary {
  total_products: number
  total_stock_items: number
  low_stock: number
  out_of_stock: number
}

export type AdjustmentMutationResult =
  | { ok: true; adjustment: AdjustmentStockRecord }
  | {
      ok: false
      message: string
      field?: 'product_id' | 'jumlah' | 'jenis' | 'alasan'
    }
