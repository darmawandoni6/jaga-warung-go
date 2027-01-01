import { getStockStatus } from '@/lib/stock'
import {
  getCatalogProductById,
  listCatalogProducts,
  updateCatalogProductStock,
} from '@/lib/catalog-store'
import type {
  AdjustmentMutationResult,
  AdjustmentStockInput,
  AdjustmentStockListQuery,
  AdjustmentStockListResponse,
  AdjustmentStockRecord,
  AdjustmentType,
  InventoryProductListResponse,
  InventoryProductQuery,
  InventorySummary,
} from '@/types/inventory.types'
import type { ProductRecord } from '@/types/catalog.types'

// Shared local mock store: adjustments mutate stock in catalog-store so
// Inventory, Products, and the adjustment history stay consistent.
let adjustments: AdjustmentStockRecord[] = [
  {
    id: 'e1b2c3d4-0001-4000-8000-000000000001',
    product_id: 'a1b2c3d4-0001-4000-8000-000000000001',
    jumlah: 4,
    stok_awal: 0,
    stok_akhir: 4,
    jenis: 'masuk',
    alasan: 'Stok awal',
    reference_type: null,
    reference_id: null,
    created_at: '2026-12-02T09:00:00.000Z',
    updated_at: '2026-12-02T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0002-4000-8000-000000000002',
    product_id: 'a1b2c3d4-0002-4000-8000-000000000002',
    jumlah: 12,
    stok_awal: 24,
    stok_akhir: 12,
    jenis: 'keluar',
    alasan: 'Penjualan',
    reference_type: 'order',
    reference_id: 'f1b2c3d4-0001-4000-8000-000000000001',
    created_at: '2026-11-29T09:00:00.000Z',
    updated_at: '2026-11-29T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0003-4000-8000-000000000003',
    product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
    jumlah: 3,
    stok_awal: 2,
    stok_akhir: 5,
    jenis: 'masuk',
    alasan: 'Restock supplier',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-26T09:00:00.000Z',
    updated_at: '2026-11-26T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0004-4000-8000-000000000004',
    product_id: 'a1b2c3d4-0004-4000-8000-000000000004',
    jumlah: 10,
    stok_awal: 10,
    stok_akhir: 20,
    jenis: 'masuk',
    alasan: 'Stok opname',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-21T09:00:00.000Z',
    updated_at: '2026-11-21T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0005-4000-8000-000000000005',
    product_id: 'a1b2c3d4-0005-4000-8000-000000000005',
    jumlah: 2,
    stok_awal: 20,
    stok_akhir: 18,
    jenis: 'keluar',
    alasan: 'Barang rusak',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-19T09:00:00.000Z',
    updated_at: '2026-11-19T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0006-4000-8000-000000000006',
    product_id: 'a1b2c3d4-0006-4000-8000-000000000006',
    jumlah: 8,
    stok_awal: 8,
    stok_akhir: 0,
    jenis: 'keluar',
    alasan: 'Barang rusak',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-16T09:00:00.000Z',
    updated_at: '2026-11-16T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0007-4000-8000-000000000007',
    product_id: 'a1b2c3d4-0007-4000-8000-000000000007',
    jumlah: 10,
    stok_awal: 25,
    stok_akhir: 35,
    jenis: 'masuk',
    alasan: 'Restock supplier',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-13T09:00:00.000Z',
    updated_at: '2026-11-13T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0008-4000-8000-000000000008',
    product_id: 'a1b2c3d4-0008-4000-8000-000000000008',
    jumlah: 18,
    stok_awal: 30,
    stok_akhir: 48,
    jenis: 'masuk',
    alasan: 'Restock supplier',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-11T09:00:00.000Z',
    updated_at: '2026-11-11T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0009-4000-8000-000000000009',
    product_id: 'a1b2c3d4-0009-4000-8000-000000000009',
    jumlah: 6,
    stok_awal: 12,
    stok_akhir: 6,
    jenis: 'keluar',
    alasan: 'Koreksi stok',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-09T09:00:00.000Z',
    updated_at: '2026-11-09T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0010-4000-8000-000000000010',
    product_id: 'a1b2c3d4-0010-4000-8000-000000000010',
    jumlah: 4,
    stok_awal: 10,
    stok_akhir: 14,
    jenis: 'masuk',
    alasan: 'Stok opname',
    reference_type: null,
    reference_id: null,
    created_at: '2026-11-06T09:00:00.000Z',
    updated_at: '2026-11-06T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0011-4000-8000-000000000011',
    product_id: 'a1b2c3d4-0012-4000-8000-000000000012',
    jumlah: 9,
    stok_awal: 0,
    stok_akhir: 9,
    jenis: 'masuk',
    alasan: 'Stok awal',
    reference_type: null,
    reference_id: null,
    created_at: '2026-10-16T09:00:00.000Z',
    updated_at: '2026-10-16T09:00:00.000Z',
  },
  {
    id: 'e1b2c3d4-0012-4000-8000-000000000012',
    product_id: 'a1b2c3d4-0011-4000-8000-000000000011',
    jumlah: 10,
    stok_awal: 40,
    stok_akhir: 50,
    jenis: 'masuk',
    alasan: 'Restock supplier',
    reference_type: null,
    reference_id: null,
    created_at: '2026-10-15T09:00:00.000Z',
    updated_at: '2026-10-15T09:00:00.000Z',
  },
]

// ponytail: mock catalog capacity is under listCatalogProducts cap (100).
function listAllProducts(): ProductRecord[] {
  return listCatalogProducts({
    page: 1,
    per_page: 100,
    sort_by: 'name',
    sort_dir: 'asc',
  }).list
}

function paginate<T>(list: T[], page: number, perPage: number) {
  const total = list.length
  const safePerPage = Math.min(Math.max(perPage, 1), 100)
  const safePage = Math.max(page, 1)
  const totalPage = total === 0 ? 0 : Math.ceil(total / safePerPage)
  const start = (safePage - 1) * safePerPage
  return {
    list: list.slice(start, start + safePerPage),
    total,
    page: safePage,
    per_page: safePerPage,
    total_page: totalPage,
  }
}

export function listInventoryProducts(
  query: InventoryProductQuery,
): InventoryProductListResponse {
  const search = query.search?.trim().toLowerCase() ?? ''
  const filtered = listAllProducts().filter((product) => {
    if (
      search &&
      !product.name.toLowerCase().includes(search) &&
      !product.barcode.toLowerCase().includes(search)
    ) {
      return false
    }
    if (query.category_id && product.category_id !== query.category_id) {
      return false
    }
    if (
      query.status &&
      getStockStatus(product.stok, product.stok_minimum) !== query.status
    ) {
      return false
    }
    return true
  })

  return paginate(filtered, query.page, query.per_page)
}

export function getInventorySummary(): InventorySummary {
  const products = listAllProducts()
  const summary: InventorySummary = {
    total_products: products.length,
    total_stock_items: 0,
    low_stock: 0,
    out_of_stock: 0,
  }

  for (const product of products) {
    summary.total_stock_items += product.stok
    const status = getStockStatus(product.stok, product.stok_minimum)
    if (status === 'low_stock') summary.low_stock += 1
    if (status === 'out_of_stock') summary.out_of_stock += 1
  }

  return summary
}

export function listAdjustmentStocks(
  query: AdjustmentStockListQuery,
): AdjustmentStockListResponse {
  const filtered = adjustments
    .filter(
      (item) => !query.product_id || item.product_id === query.product_id,
    )
    .sort((left, right) =>
      right.created_at.localeCompare(left.created_at),
    )
    .map((item) => ({ ...item }))

  return paginate(filtered, query.page, query.per_page)
}

export function createAdjustmentStock(
  input: AdjustmentStockInput,
): AdjustmentMutationResult {
  const product = getCatalogProductById(input.product_id)
  if (!product) {
    return {
      ok: false,
      field: 'product_id',
      message: 'product tidak ditemukan',
    }
  }
  if (!product.aktif) {
    return {
      ok: false,
      field: 'product_id',
      message: 'product tidak aktif',
    }
  }

  if (!Number.isInteger(input.jumlah) || input.jumlah <= 0) {
    return {
      ok: false,
      field: 'jumlah',
      message: 'jumlah harus lebih dari 0',
    }
  }

  const jenis: AdjustmentType = input.jenis
  if (jenis !== 'masuk' && jenis !== 'keluar') {
    return {
      ok: false,
      field: 'jenis',
      message: 'jenis adjustment tidak valid',
    }
  }

  const alasan = input.alasan.trim()
  if (!alasan) {
    return {
      ok: false,
      field: 'alasan',
      message: 'alasan wajib diisi',
    }
  }
  if (alasan.length > 255) {
    return {
      ok: false,
      field: 'alasan',
      message: 'alasan maksimal 255 karakter',
    }
  }

  const stokAwal = product.stok
  const stokAkhir =
    jenis === 'masuk' ? stokAwal + input.jumlah : stokAwal - input.jumlah
  if (stokAkhir < 0) {
    return {
      ok: false,
      field: 'jumlah',
      message: 'stok tidak mencukupi',
    }
  }

  if (!updateCatalogProductStock(product.id, stokAkhir)) {
    return { ok: false, message: 'gagal memperbarui stok produk' }
  }

  const now = new Date().toISOString()
  const adjustment: AdjustmentStockRecord = {
    id: crypto.randomUUID(),
    product_id: product.id,
    jumlah: input.jumlah,
    stok_awal: stokAwal,
    stok_akhir: stokAkhir,
    jenis,
    alasan,
    reference_type: null,
    reference_id: null,
    created_at: now,
    updated_at: now,
  }
  adjustments = [adjustment, ...adjustments]

  return { ok: true, adjustment: { ...adjustment } }
}
