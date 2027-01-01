import type {
  CategoryInput,
  CategoryListResponse,
  CategoryRecord,
  CategoryWithCount,
  MutationResult,
  ProductInput,
  ProductListQuery,
  ProductListResponse,
  ProductRecord,
  ProductSummary,
} from '@/types/catalog.types'

// Shared local mock store: Products and Categories mutate the same dataset.
// Replace this module with API-backed data sources during backend integration.
interface StoredProduct {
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
  created_at: string
}

const categorySeeds: CategoryRecord[] = [
  {
    id: 'c1b2c3d4-0005-4000-8000-000000000005',
    name: 'Lainnya',
    created_at: '2026-11-02T08:00:00.000Z',
    updated_at: '2026-11-02T08:00:00.000Z',
  },
  {
    id: 'c1b2c3d4-0004-4000-8000-000000000004',
    name: 'Kebersihan',
    created_at: '2026-11-01T08:00:00.000Z',
    updated_at: '2026-11-01T08:00:00.000Z',
  },
  {
    id: 'c1b2c3d4-0003-4000-8000-000000000003',
    name: 'Minuman',
    created_at: '2026-10-30T08:00:00.000Z',
    updated_at: '2026-10-30T08:00:00.000Z',
  },
  {
    id: 'c1b2c3d4-0002-4000-8000-000000000002',
    name: 'Makanan Instan',
    created_at: '2026-10-29T08:00:00.000Z',
    updated_at: '2026-10-29T08:00:00.000Z',
  },
  {
    id: 'c1b2c3d4-0001-4000-8000-000000000001',
    name: 'Sembako',
    created_at: '2026-10-28T08:00:00.000Z',
    updated_at: '2026-10-28T08:00:00.000Z',
  },
]

const productSeeds: StoredProduct[] = [
  {
    id: 'a1b2c3d4-0001-4000-8000-000000000001',
    name: 'Beras Premium 5kg',
    barcode: '8991234567001',
    image_url:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=160&q=80',
    harga_modal: 62000,
    harga_jual: 72000,
    stok: 4,
    stok_minimum: 10,
    satuan: 'karung',
    aktif: true,
    category_id: 'c1b2c3d4-0001-4000-8000-000000000001',
    created_at: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0002-4000-8000-000000000002',
    name: 'Indomie Goreng',
    barcode: '8991234567002',
    image_url:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=160&q=80',
    harga_modal: 2800,
    harga_jual: 3500,
    stok: 12,
    stok_minimum: 24,
    satuan: 'dus',
    aktif: true,
    category_id: 'c1b2c3d4-0002-4000-8000-000000000002',
    created_at: '2026-11-28T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0003-4000-8000-000000000003',
    name: 'Kopi Bubuk 200g',
    barcode: '8991234567003',
    image_url:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=160&q=80',
    harga_modal: 15000,
    harga_jual: 18000,
    stok: 5,
    stok_minimum: 8,
    satuan: 'bungkus',
    aktif: true,
    category_id: 'c1b2c3d4-0003-4000-8000-000000000003',
    created_at: '2026-11-25T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0004-4000-8000-000000000004',
    name: 'Minyak Goreng 2L',
    barcode: '8991234567004',
    image_url:
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=160&q=80',
    harga_modal: 30000,
    harga_jual: 35000,
    stok: 20,
    stok_minimum: 10,
    satuan: 'botol',
    aktif: true,
    category_id: 'c1b2c3d4-0001-4000-8000-000000000001',
    created_at: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0005-4000-8000-000000000005',
    name: 'Gula Pasir 1kg',
    barcode: '8991234567005',
    image_url:
      'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=160&q=80',
    harga_modal: 14500,
    harga_jual: 17000,
    stok: 18,
    stok_minimum: 8,
    satuan: 'kg',
    aktif: true,
    category_id: 'c1b2c3d4-0001-4000-8000-000000000001',
    created_at: '2026-11-18T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0006-4000-8000-000000000006',
    name: 'Susu UHT 1L',
    barcode: '8991234567006',
    image_url:
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=160&q=80',
    harga_modal: 16000,
    harga_jual: 19000,
    stok: 0,
    stok_minimum: 8,
    satuan: 'kotak',
    aktif: true,
    category_id: 'c1b2c3d4-0003-4000-8000-000000000003',
    created_at: '2026-11-15T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0007-4000-8000-000000000007',
    name: 'Teh Celup 25s',
    barcode: '8991234567007',
    image_url: '',
    harga_modal: 5500,
    harga_jual: 7000,
    stok: 35,
    stok_minimum: 10,
    satuan: 'kotak',
    aktif: true,
    category_id: 'c1b2c3d4-0003-4000-8000-000000000003',
    created_at: '2026-11-12T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0008-4000-8000-000000000008',
    name: 'Sampo Sachet',
    barcode: '8991234567008',
    image_url: '',
    harga_modal: 800,
    harga_jual: 1200,
    stok: 48,
    stok_minimum: 20,
    satuan: 'sachet',
    aktif: true,
    category_id: 'c1b2c3d4-0004-4000-8000-000000000004',
    created_at: '2026-11-10T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0009-4000-8000-000000000009',
    name: 'Sabun Mandi 85g',
    barcode: '8991234567009',
    image_url: '',
    harga_modal: 3200,
    harga_jual: 4500,
    stok: 6,
    stok_minimum: 10,
    satuan: 'pcs',
    aktif: true,
    category_id: 'c1b2c3d4-0004-4000-8000-000000000004',
    created_at: '2026-11-08T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0010-4000-8000-000000000010',
    name: 'Pasta Gigi 190g',
    barcode: '8991234567010',
    image_url: '',
    harga_modal: 9000,
    harga_jual: 12000,
    stok: 14,
    stok_minimum: 6,
    satuan: 'tube',
    aktif: true,
    category_id: 'c1b2c3d4-0004-4000-8000-000000000004',
    created_at: '2026-11-05T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0011-4000-8000-000000000011',
    name: 'Air Mineral 600ml',
    barcode: '8991234567011',
    image_url: '',
    harga_modal: 2000,
    harga_jual: 3000,
    stok: 50,
    stok_minimum: 24,
    satuan: 'botol',
    aktif: false,
    category_id: 'c1b2c3d4-0003-4000-8000-000000000003',
    created_at: '2026-10-20T09:00:00.000Z',
  },
  {
    id: 'a1b2c3d4-0012-4000-8000-000000000012',
    name: 'Telur Ayam 1kg',
    barcode: '8991234567012',
    image_url: '',
    harga_modal: 25000,
    harga_jual: 29000,
    stok: 9,
    stok_minimum: 5,
    satuan: 'kg',
    aktif: true,
    category_id: 'c1b2c3d4-0001-4000-8000-000000000001',
    created_at: '2026-10-15T09:00:00.000Z',
  },
]

let categories = categorySeeds.map((category) => ({ ...category }))
let products = productSeeds.map((product) => ({ ...product }))

function toCategoryResponse(category: CategoryRecord): CategoryRecord {
  return { ...category }
}

function toProductResponse(product: StoredProduct): ProductRecord {
  const category =
    categories.find((item) => item.id === product.category_id) ?? null
  return {
    id: product.id,
    name: product.name,
    barcode: product.barcode,
    image_url: product.image_url,
    harga_modal: product.harga_modal,
    harga_jual: product.harga_jual,
    stok: product.stok,
    stok_minimum: product.stok_minimum,
    satuan: product.satuan,
    aktif: product.aktif,
    category_id: product.category_id,
    category: category ? toCategoryResponse(category) : null,
    created_at: product.created_at,
  }
}

function findProductIndex(id: string) {
  return products.findIndex((product) => product.id === id)
}

export function getCatalogProductById(id: string): ProductRecord | null {
  const product = products.find((item) => item.id === id)
  return product ? toProductResponse(product) : null
}

export function updateCatalogProductStock(id: string, stok: number): boolean {
  if (!Number.isInteger(stok) || stok < 0) return false
  const index = findProductIndex(id)
  if (index < 0) return false
  products = products.map((product, productIndex) =>
    productIndex === index ? { ...product, stok } : product,
  )
  return true
}

function findCategoryIndex(id: string) {
  return categories.findIndex((category) => category.id === id)
}

function hasDuplicateBarcode(barcode: string, excludeId?: string) {
  const normalized = barcode.toLowerCase()
  return products.some(
    (product) =>
      product.id !== excludeId &&
      product.barcode.toLowerCase() === normalized,
  )
}

function hasDuplicateCategoryName(name: string, excludeId?: string) {
  const normalized = name.toLowerCase()
  return categories.some(
    (category) =>
      category.id !== excludeId &&
      category.name.toLowerCase() === normalized,
  )
}

function validateProductInput(
  input: ProductInput,
  excludeId?: string,
): MutationResult | null {
  if (hasDuplicateBarcode(input.barcode, excludeId)) {
    return {
      ok: false,
      field: 'barcode',
      message: 'product barcode sudah ada',
    }
  }
  if (!input.name.trim() || input.name.trim().length > 200) {
    return { ok: false, field: 'name', message: 'nama produk wajib diisi dan maksimal 200 karakter' }
  }
  if (!input.barcode.trim() || input.barcode.trim().length > 64) {
    return { ok: false, field: 'barcode', message: 'barcode wajib diisi dan maksimal 64 karakter' }
  }
  if (input.image_url.length > 500) {
    return { ok: false, message: 'URL gambar maksimal 500 karakter' }
  }
  if (input.harga_modal < 0 || input.harga_jual <= 0 || !Number.isFinite(input.harga_modal) || !Number.isFinite(input.harga_jual)) {
    return { ok: false, field: 'harga_jual', message: 'harga tidak valid' }
  }
  if (!Number.isInteger(input.stok) || input.stok < 0 || !Number.isInteger(input.stok_minimum) || input.stok_minimum < 0) {
    return { ok: false, message: 'stok harus bilangan bulat nol atau lebih' }
  }
  if (input.satuan.length > 20) return { ok: false, message: 'satuan maksimal 20 karakter' }
  if (findCategoryIndex(input.category_id) < 0) {
    return {
      ok: false,
      field: 'category_id',
      message: 'kategori tidak ditemukan',
    }
  }
  if (input.harga_jual <= input.harga_modal) {
    return {
      ok: false,
      field: 'harga_jual',
      message: 'harga jual harus lebih besar dari harga modal',
    }
  }
  return null
}

export function listCatalogProducts(
  query: ProductListQuery,
): ProductListResponse {
  const search = query.search?.trim().toLowerCase() ?? ''
  const filtered = products.filter((product) => {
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
    if (query.aktif !== undefined && product.aktif !== query.aktif) {
      return false
    }
    if (query.low_stock && product.stok > product.stok_minimum) {
      return false
    }
    return true
  })

  filtered.sort((left, right) => {
    let comparison = 0
    switch (query.sort_by) {
      case 'name':
        comparison = left.name.localeCompare(right.name, 'id')
        break
      case 'harga_jual':
        comparison = left.harga_jual - right.harga_jual
        break
      case 'stok':
        comparison = left.stok - right.stok
        break
      case 'created_at':
        comparison = left.created_at.localeCompare(right.created_at)
        break
    }
    return query.sort_dir === 'asc' ? comparison : -comparison
  })

  const total = filtered.length
  const perPage = Math.min(Math.max(query.per_page, 1), 100)
  const totalPage = total === 0 ? 0 : Math.ceil(total / perPage)
  const page = totalPage === 0 ? 1 : Math.min(Math.max(query.page, 1), totalPage)
  const start = (page - 1) * perPage

  return {
    list: filtered.slice(start, start + perPage).map(toProductResponse),
    total,
    page,
    per_page: perPage,
    total_page: totalPage,
  }
}

export function listCatalogCategories(): CategoryListResponse {
  const list = [...categories]
    .sort((left, right) => right.created_at.localeCompare(left.created_at))
    .map(toCategoryResponse)
  return { list, total: list.length }
}

export function listCatalogCategoriesWithCount(): CategoryWithCount[] {
  const counts = new Map<string, number>()
  for (const product of products) {
    counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1)
  }
  return listCatalogCategories().list.map((category) => ({
    ...category,
    product_count: counts.get(category.id) ?? 0,
  }))
}

export function getCatalogSummary(): ProductSummary {
  return {
    total_products: products.length,
    active_products: products.filter((product) => product.aktif).length,
    low_stock: products.filter(
      (product) => product.stok > 0 && product.stok <= product.stok_minimum,
    ).length,
    out_of_stock: products.filter((product) => product.stok <= 0).length,
  }
}

export function createCatalogProduct(input: ProductInput): MutationResult {
  if (input.harga_jual === 0 || input.stok === 0 || input.stok_minimum === 0) {
    return { ok: false, message: 'harga_jual, stok, dan stok_minimum wajib bukan nol saat membuat produk' }
  }
  const error = validateProductInput(input)
  if (error) return error

  products = [
    ...products,
    {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      barcode: input.barcode.trim(),
      image_url: input.image_url.trim(),
      harga_modal: input.harga_modal,
      harga_jual: input.harga_jual,
      stok: input.stok,
      stok_minimum: input.stok_minimum,
      satuan: input.satuan.trim(),
      aktif: input.aktif,
      category_id: input.category_id,
      created_at: new Date().toISOString(),
    },
  ]
  return { ok: true }
}

export function updateCatalogProduct(
  id: string,
  input: ProductInput,
): MutationResult {
  const index = findProductIndex(id)
  if (index < 0) {
    return { ok: false, message: 'product tidak ditemukan' }
  }
  const error = validateProductInput(input, id)
  if (error) return error

  const existing = products[index]
  products = products.map((product, productIndex) =>
    productIndex === index
      ? {
          ...existing,
          name: input.name.trim(),
          barcode: input.barcode.trim(),
          image_url: input.image_url.trim(),
          harga_modal: input.harga_modal,
          harga_jual: input.harga_jual,
          stok: input.stok,
          stok_minimum: input.stok_minimum,
          satuan: input.satuan.trim(),
          aktif: input.aktif,
          category_id: input.category_id,
        }
      : product,
  )
  return { ok: true }
}

export function deactivateCatalogProduct(id: string): MutationResult {
  const index = findProductIndex(id)
  if (index < 0) {
    return { ok: false, message: 'product tidak ditemukan' }
  }
  products = products.map((product, productIndex) =>
    productIndex === index ? { ...product, aktif: false } : product,
  )
  return { ok: true }
}

export function deleteCatalogProductPermanent(id: string): MutationResult {
  if (findProductIndex(id) < 0) {
    return { ok: false, message: 'product tidak ditemukan' }
  }
  products = products.filter((product) => product.id !== id)
  return { ok: true }
}

export function createCatalogCategory(input: CategoryInput): MutationResult {
  const name = input.name.trim()
  if (!name || name.length > 100) return { ok: false, field: 'name', message: 'nama kategori wajib diisi dan maksimal 100 karakter' }
  if (hasDuplicateCategoryName(name)) {
    return { ok: false, field: 'name', message: 'nama kategori sudah dipakai' }
  }
  const now = new Date().toISOString()
  categories = [
    ...categories,
    {
      id: crypto.randomUUID(),
      name,
      created_at: now,
      updated_at: now,
    },
  ]
  return { ok: true }
}

export function updateCatalogCategory(
  id: string,
  input: CategoryInput,
): MutationResult {
  if (findCategoryIndex(id) < 0) {
    return { ok: false, message: 'kategori tidak ditemukan' }
  }
  const name = input.name.trim()
  if (!name || name.length > 100) return { ok: false, field: 'name', message: 'nama kategori wajib diisi dan maksimal 100 karakter' }
  if (hasDuplicateCategoryName(name, id)) {
    return { ok: false, field: 'name', message: 'nama kategori sudah dipakai' }
  }
  categories = categories.map((category) =>
    category.id === id
      ? { ...category, name, updated_at: new Date().toISOString() }
      : category,
  )
  return { ok: true }
}

export function deleteCatalogCategory(id: string): MutationResult {
  if (findCategoryIndex(id) < 0) {
    return { ok: false, message: 'kategori tidak ditemukan' }
  }
  if (products.some((product) => product.category_id === id)) {
    return { ok: false, message: 'kategori masih memiliki produk' }
  }
  categories = categories.filter((category) => category.id !== id)
  return { ok: true }
}
