export interface CategoryRecord {
  id: string
  name: string
  created_at: string
  updated_at: string
}

export interface CategoryWithCount extends CategoryRecord {
  product_count: number
}

export interface CategoryListResponse {
  list: CategoryRecord[]
  total: number
}

export interface ProductRecord {
  id: string
  name: string
  barcode: string
  image_url: string
  harga_modal: number
  harga_jual: number
  stok: number
  stok_minimum: number
  satuan: string
  aktif: boolean
  category_id: string
  category: CategoryRecord | null
  created_at: string
}

export interface ProductListResponse {
  list: ProductRecord[]
  total: number
  page: number
  per_page: number
  total_page: number
}

export type ProductSortBy = 'name' | 'harga_jual' | 'stok' | 'created_at'
export type SortDirection = 'asc' | 'desc'

export interface ProductListQuery {
  search?: string
  category_id?: string
  aktif?: boolean
  low_stock?: boolean
  page: number
  per_page: number
  sort_by: ProductSortBy
  sort_dir: SortDirection
}

export interface ProductSummary {
  total_products: number
  active_products: number
  low_stock: number
  out_of_stock: number
}

export interface ProductInput {
  name: string
  barcode: string
  image_url: string
  harga_modal: number
  harga_jual: number
  stok: number
  stok_minimum: number
  satuan: string
  aktif: boolean
  category_id: string
}

export interface CategoryInput {
  name: string
}

export type MutationResult =
  | { ok: true }
  | {
      ok: false
      message: string
       field?: 'name' | 'barcode' | 'category_id' | 'harga_jual'
    }
