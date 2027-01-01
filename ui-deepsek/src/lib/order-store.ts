import { getCatalogProductById } from '@/lib/catalog-store'
import type {
  DiscountType,
  OrderInput,
  OrderItemInput,
  OrderItemRecord,
  OrderListQuery,
  OrderListResponse,
  OrderMutationField,
  OrderMutationResult,
  OrderRecord,
  PaymentInput,
  PaymentListQuery,
  PaymentListResponse,
  PaymentMutationResult,
  PaymentPagedListResponse,
  PaymentRecord,
} from '@/types/order.types'

const DEMO_USER_PHONE = '081234567890'

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

export function calculateDiscountAmount(
  subtotal: number,
  type: DiscountType,
  value: number,
) {
  if (value <= 0 || subtotal <= 0) return 0
  const raw = type === 'percent' ? (subtotal * value) / 100 : value
  return roundCurrency(Math.min(raw, subtotal))
}

function cloneOrder(order: OrderRecord): OrderRecord {
  return {
    ...order,
    items: order.items.map((item) => ({ ...item })),
  }
}

function clonePayment(payment: PaymentRecord): PaymentRecord {
  return { ...payment }
}

function buildQrString(paymentId: string, amount: number) {
  return `00020101021226620014ID.CO.QRIS.WWW0215ID${paymentId.replace(/-/g, '').slice(0, 20)}5204581253033605802ID5914TOKO NUSANTARA6007JAKARTA6105101105406${String(Math.round(amount)).padStart(6, '0')}6304MOCK`
}

function buildQrImageUrl(seed: string) {
  const size = 21
  let hash = 2166136261
  for (const character of seed) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }

  const rects: string[] = []
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let dark = false
      if (x < 7 && y < 7) {
        dark = isFinderModule(x, y)
      } else if (x >= size - 7 && y < 7) {
        dark = isFinderModule(x - (size - 7), y)
      } else if (x < 7 && y >= size - 7) {
        dark = isFinderModule(x, y - (size - 7))
      } else {
        hash = Math.imul(hash ^ (x * 73856093 + y * 19349663), 16777619)
        dark = ((hash >>> 0) & 1) === 1
      }
      if (dark) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`)
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><g fill="#111">${rects.join('')}</g></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function isFinderModule(x: number, y: number) {
  const border = x === 0 || x === 6 || y === 0 || y === 6
  const center = x >= 2 && x <= 4 && y >= 2 && y <= 4
  return border || center
}

function seedItems(
  entries: Array<[string, string, number, number]>,
): OrderItemRecord[] {
  return entries.map(([productId, productName, jumlah, hargaSatuan]) => ({
    id: crypto.randomUUID(),
    product_id: productId,
    product_name: productName,
    jumlah,
    harga_satuan: hargaSatuan,
    subtotal: roundCurrency(hargaSatuan * jumlah),
  }))
}

interface SeedOrderInput {
  id: string
  customer_name: string | null
  customer_phone: string | null
  status: OrderRecord['status']
  discount_type: DiscountType
  discount_value: number
  paid_at?: string | null
  created_at: string
  updated_at: string
  items: Array<[string, string, number, number]>
}

function seedOrder(input: SeedOrderInput): OrderRecord {
  const items = seedItems(input.items)
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const discountAmount = calculateDiscountAmount(
    subtotal,
    input.discount_type,
    input.discount_value,
  )
  return {
    id: input.id,
    user_phone: DEMO_USER_PHONE,
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    status: input.status,
    discount_type: input.discount_type,
    discount_value: input.discount_value,
    discount_amount: discountAmount,
    total: roundCurrency(subtotal - discountAmount),
    paid_at: input.paid_at ?? null,
    items,
    created_at: input.created_at,
    updated_at: input.updated_at,
  }
}

const orderSeeds: OrderRecord[] = [
  seedOrder({
    id: 'f1b2c3d4-0001-4000-8000-000000000001',
    customer_name: 'Budi Santoso',
    customer_phone: '081299990000',
    status: 'paid',
    discount_type: 'nominal',
    discount_value: 5000,
    paid_at: '2026-12-28T05:12:00.000Z',
    created_at: '2026-12-28T04:50:00.000Z',
    updated_at: '2026-12-28T05:12:00.000Z',
    items: [
      [
        'a1b2c3d4-0001-4000-8000-000000000001',
        'Beras Premium 5kg',
        1,
        72000,
      ],
      ['a1b2c3d4-0002-4000-8000-000000000002', 'Indomie Goreng', 4, 3500],
      ['a1b2c3d4-0005-4000-8000-000000000005', 'Gula Pasir 1kg', 2, 17000],
    ],
  }),
  seedOrder({
    id: 'f1b2c3d4-0002-4000-8000-000000000002',
    customer_name: 'Siti Aminah',
    customer_phone: '081377712345',
    status: 'paid',
    discount_type: 'percent',
    discount_value: 5,
    paid_at: '2026-12-29T08:45:00.000Z',
    created_at: '2026-12-29T08:10:00.000Z',
    updated_at: '2026-12-29T08:45:00.000Z',
    items: [
      ['a1b2c3d4-0004-4000-8000-000000000004', 'Minyak Goreng 2L', 2, 35000],
      ['a1b2c3d4-0012-4000-8000-000000000012', 'Telur Ayam 1kg', 1, 29000],
      ['a1b2c3d4-0006-4000-8000-000000000006', 'Susu UHT 1L', 1, 19000],
    ],
  }),
  seedOrder({
    id: 'f1b2c3d4-0003-4000-8000-000000000003',
    customer_name: 'Ibu Sari',
    customer_phone: '081234567812',
    status: 'pending_payment',
    discount_type: 'nominal',
    discount_value: 0,
    created_at: '2026-12-30T03:00:00.000Z',
    updated_at: '2026-12-30T03:15:00.000Z',
    items: [
      ['a1b2c3d4-0003-4000-8000-000000000003', 'Kopi Bubuk 200g', 3, 18000],
      ['a1b2c3d4-0005-4000-8000-000000000005', 'Gula Pasir 1kg', 2, 17000],
    ],
  }),
  seedOrder({
    id: 'f1b2c3d4-0004-4000-8000-000000000004',
    customer_name: 'Andi Wijaya',
    customer_phone: '085712345678',
    status: 'pending_payment',
    discount_type: 'percent',
    discount_value: 10,
    created_at: '2026-12-30T06:20:00.000Z',
    updated_at: '2026-12-30T06:30:00.000Z',
    items: [
      ['a1b2c3d4-0004-4000-8000-000000000004', 'Minyak Goreng 2L', 1, 35000],
      ['a1b2c3d4-0002-4000-8000-000000000002', 'Indomie Goreng', 6, 3500],
      ['a1b2c3d4-0007-4000-8000-000000000007', 'Teh Celup 25s', 2, 7000],
    ],
  }),
  seedOrder({
    id: 'f1b2c3d4-0005-4000-8000-000000000005',
    customer_name: 'Rina Lestari',
    customer_phone: '081255501234',
    status: 'draft',
    discount_type: 'nominal',
    discount_value: 0,
    created_at: '2026-12-30T08:50:00.000Z',
    updated_at: '2026-12-30T09:15:00.000Z',
    items: [
      ['a1b2c3d4-0008-4000-8000-000000000008', 'Sampo Sachet', 10, 1200],
      ['a1b2c3d4-0010-4000-8000-000000000010', 'Pasta Gigi 190g', 2, 12000],
    ],
  }),
  seedOrder({
    id: 'f1b2c3d4-0006-4000-8000-000000000006',
    customer_name: 'Dewi Lestari',
    customer_phone: '081211112222',
    status: 'draft',
    discount_type: 'nominal',
    discount_value: 10000,
    created_at: '2026-12-29T13:40:00.000Z',
    updated_at: '2026-12-29T14:05:00.000Z',
    items: [
      [
        'a1b2c3d4-0001-4000-8000-000000000001',
        'Beras Premium 5kg',
        1,
        72000,
      ],
      ['a1b2c3d4-0012-4000-8000-000000000012', 'Telur Ayam 1kg', 2, 29000],
    ],
  }),
]

const pendingQrisExpiry = new Date(Date.now() + 20 * 60 * 1000).toISOString()

const paymentSeeds: PaymentRecord[] = [
  {
    id: 'c1b2c3d4-0001-4000-8000-000000000001',
    order_id: 'f1b2c3d4-0004-4000-8000-000000000004',
    metode: 'qris',
    status: 'pending',
    jumlah: 63000,
    reason: null,
    gateway_provider: 'midtrans',
    gateway_transaction_id: 'mock-qris-63000',
    gateway_status: 'pending',
    qr_string: buildQrString(
      'c1b2c3d4-0001-4000-8000-000000000001',
      63000,
    ),
    qr_image_url: buildQrImageUrl('pending-qris-63000'),
    expires_at: pendingQrisExpiry,
    paid_at: null,
    created_at: '2026-12-30T06:30:00.000Z',
    updated_at: '2026-12-30T06:30:00.000Z',
  },
  {
    id: 'c1b2c3d4-0002-4000-8000-000000000002',
    order_id: 'f1b2c3d4-0003-4000-8000-000000000003',
    metode: 'cash',
    status: 'pending',
    jumlah: 88000,
    reason: null,
    gateway_provider: null,
    gateway_transaction_id: null,
    gateway_status: null,
    qr_string: null,
    qr_image_url: null,
    expires_at: null,
    paid_at: null,
    created_at: '2026-12-30T03:15:00.000Z',
    updated_at: '2026-12-30T03:15:00.000Z',
  },
  {
    id: 'c1b2c3d4-0003-4000-8000-000000000003',
    order_id: 'f1b2c3d4-0006-4000-8000-000000000006',
    metode: 'cash',
    status: 'cancelled',
    jumlah: 120000,
    reason: 'user_cancelled',
    gateway_provider: null,
    gateway_transaction_id: null,
    gateway_status: null,
    qr_string: null,
    qr_image_url: null,
    expires_at: null,
    paid_at: null,
    created_at: '2026-12-29T13:45:00.000Z',
    updated_at: '2026-12-29T14:05:00.000Z',
  },
  {
    id: 'c1b2c3d4-0004-4000-8000-000000000004',
    order_id: 'f1b2c3d4-0005-4000-8000-000000000005',
    metode: 'qris',
    status: 'failed',
    jumlah: 36000,
    reason: 'midtrans_failure',
    gateway_provider: 'midtrans',
    gateway_transaction_id: 'mock-qris-failed-36000',
    gateway_status: 'failure',
    qr_string: buildQrString(
      'c1b2c3d4-0004-4000-8000-000000000004',
      36000,
    ),
    qr_image_url: buildQrImageUrl('failed-qris-36000'),
    expires_at: '2026-12-30T09:05:00.000Z',
    paid_at: null,
    created_at: '2026-12-30T08:55:00.000Z',
    updated_at: '2026-12-30T09:15:00.000Z',
  },
  {
    id: 'c1b2c3d4-0005-4000-8000-000000000005',
    order_id: 'f1b2c3d4-0001-4000-8000-000000000001',
    metode: 'cash',
    status: 'paid',
    jumlah: 115000,
    reason: null,
    gateway_provider: null,
    gateway_transaction_id: null,
    gateway_status: null,
    qr_string: null,
    qr_image_url: null,
    expires_at: null,
    paid_at: '2026-12-28T05:12:00.000Z',
    created_at: '2026-12-28T04:55:00.000Z',
    updated_at: '2026-12-28T05:12:00.000Z',
  },
  {
    id: 'c1b2c3d4-0006-4000-8000-000000000006',
    order_id: 'f1b2c3d4-0002-4000-8000-000000000002',
    metode: 'qris',
    status: 'paid',
    jumlah: 112100,
    reason: null,
    gateway_provider: 'midtrans',
    gateway_transaction_id: 'mock-qris-paid-112100',
    gateway_status: 'settlement',
    qr_string: buildQrString(
      'c1b2c3d4-0006-4000-8000-000000000006',
      112100,
    ),
    qr_image_url: buildQrImageUrl('paid-qris-112100'),
    expires_at: '2026-12-29T08:30:00.000Z',
    paid_at: '2026-12-29T08:45:00.000Z',
    created_at: '2026-12-29T08:15:00.000Z',
    updated_at: '2026-12-29T08:45:00.000Z',
  },
]

let orders = orderSeeds.map(cloneOrder)
let payments = paymentSeeds.map(clonePayment)

function normalizeOptional(value: string | null | undefined) {
  if (!value) return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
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

function buildOrderItems(
  inputs: OrderItemInput[],
):
  | { ok: true; items: OrderItemRecord[] }
  | { ok: false; message: string; field: OrderMutationField } {
  if (inputs.length === 0) {
    return {
      ok: false,
      field: 'items',
      message: 'order harus memiliki minimal satu item',
    }
  }

  const seen = new Set<string>()
  const items: OrderItemRecord[] = []

  for (const input of inputs) {
    const productId = input.product_id.trim()
    if (!productId) {
      return {
        ok: false,
        field: 'items',
        message: 'product_id wajib diisi',
      }
    }
    if (!Number.isInteger(input.jumlah) || input.jumlah <= 0) {
      return {
        ok: false,
        field: 'items',
        message: 'jumlah wajib diisi > 0',
      }
    }
    if (seen.has(productId)) {
      return {
        ok: false,
        field: 'items',
        message: 'produk duplikat dalam order',
      }
    }
    seen.add(productId)

    const product = getCatalogProductById(productId)
    if (!product) {
      return {
        ok: false,
        field: 'items',
        message: 'product_id wajib diisi',
      }
    }
    if (!product.aktif) {
      return {
        ok: false,
        field: 'items',
        message: 'product tidak aktif',
      }
    }
    if (product.stok < input.jumlah) {
      return {
        ok: false,
        field: 'items',
        message: 'stok produk tidak mencukupi',
      }
    }

    items.push({
      id: crypto.randomUUID(),
      product_id: product.id,
      product_name: product.name,
      jumlah: input.jumlah,
      harga_satuan: product.harga_jual,
      subtotal: roundCurrency(product.harga_jual * input.jumlah),
    })
  }

  return { ok: true, items }
}

function buildOrderPricing(
  input: OrderInput,
  items: OrderItemRecord[],
):
  | {
      ok: true
      discountType: DiscountType
      discountValue: number
      discountAmount: number
      total: number
    }
  | { ok: false; message: string; field: OrderMutationField } {
  const discountType = input.discount_type ?? 'nominal'
  if (discountType !== 'nominal' && discountType !== 'percent') {
    return {
      ok: false,
      field: 'discount_type',
      message: 'tipe diskon tidak valid',
    }
  }
  const discountValue = input.discount_value ?? 0
  if (!Number.isFinite(discountValue) || discountValue < 0) {
    return {
      ok: false,
      field: 'discount_value',
      message: 'tipe diskon tidak valid',
    }
  }
  if (discountType === 'percent' && discountValue > 100) {
    return {
      ok: false,
      field: 'discount_value',
      message: 'diskon persen maksimal 100',
    }
  }

  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.subtotal, 0),
  )
  if (discountType === 'nominal' && discountValue > subtotal) {
    return {
      ok: false,
      field: 'discount_value',
      message: 'diskon melebihi subtotal order',
    }
  }

  const discountAmount = calculateDiscountAmount(
    subtotal,
    discountType,
    discountValue,
  )
  const total = roundCurrency(subtotal - discountAmount)
  if (total <= 0) {
    return {
      ok: false,
      field: 'discount_value',
      message: 'total order harus lebih besar dari 0',
    }
  }

  return {
    ok: true,
    discountType,
    discountValue,
    discountAmount,
    total,
  }
}

function validateCustomer(
  input: OrderInput,
):
  | { ok: true; customerName: string | null; customerPhone: string | null }
  | { ok: false; message: string; field: OrderMutationField } {
  const customerName = normalizeOptional(input.customer_name)
  const customerPhone = normalizeOptional(input.customer_phone)
  if (customerName && customerName.length > 200) {
    return {
      ok: false,
      field: 'customer_name',
      message: 'nama pelanggan maksimal 200 karakter',
    }
  }
  if (customerPhone && customerPhone.length > 20) {
    return {
      ok: false,
      field: 'customer_phone',
      message: 'nomor telepon pelanggan maksimal 20 karakter',
    }
  }
  return { ok: true, customerName, customerPhone }
}

export function listOrders(query: OrderListQuery): OrderListResponse {
  const search = query.search?.trim().toLowerCase() ?? ''
  const filtered = orders
    .filter((order) => {
      if (query.status && order.status !== query.status) return false
      if (!search) return true
      return (
        (order.customer_name?.toLowerCase().includes(search) ?? false) ||
        (order.customer_phone?.toLowerCase().includes(search) ?? false)
      )
    })
    .sort((left, right) => right.created_at.localeCompare(left.created_at))
    .map(cloneOrder)

  const result = paginate(filtered, query.page, query.per_page)
  return { ...result, list: result.list.map(cloneOrder) }
}

export function getOrder(id: string): OrderRecord | null {
  const order = orders.find((item) => item.id === id)
  return order ? cloneOrder(order) : null
}

export function getPayment(id: string): PaymentRecord | null {
  const payment = payments.find((item) => item.id === id)
  return payment ? clonePayment(payment) : null
}

export function listPayments(query: PaymentListQuery): PaymentPagedListResponse {
  const orderId = query.order_id?.trim().toLowerCase() ?? ''
  const filtered = payments
    .filter((payment) => {
      const order = orders.find((item) => item.id === payment.order_id)
      if (!order || order.user_phone !== DEMO_USER_PHONE) return false
      if (query.status && payment.status !== query.status) return false
      if (query.metode && payment.metode !== query.metode) return false
      if (orderId && payment.order_id.toLowerCase() !== orderId) return false
      return true
    })
    .sort((left, right) => right.created_at.localeCompare(left.created_at))
    .map(clonePayment)
  return paginate(filtered, query.page, query.per_page)
}

export function getOrderPayments(orderId: string): PaymentListResponse {
  const list = payments
    .filter((payment) => payment.order_id === orderId)
    .sort((left, right) => right.created_at.localeCompare(left.created_at))
    .map(clonePayment)
  return { list, total: list.length }
}

export function createOrder(input: OrderInput): OrderMutationResult {
  const customer = validateCustomer(input)
  if (!customer.ok) return customer
  const built = buildOrderItems(input.items)
  if (!built.ok) return built
  const pricing = buildOrderPricing(input, built.items)
  if (!pricing.ok) return pricing

  const now = new Date().toISOString()
  const order: OrderRecord = {
    id: crypto.randomUUID(),
    user_phone: DEMO_USER_PHONE,
    customer_name: customer.customerName,
    customer_phone: customer.customerPhone,
    status: 'draft',
    discount_type: pricing.discountType,
    discount_value: pricing.discountValue,
    discount_amount: pricing.discountAmount,
    total: pricing.total,
    paid_at: null,
    items: built.items,
    created_at: now,
    updated_at: now,
  }
  orders = [cloneOrder(order), ...orders]
  return { ok: true, order: cloneOrder(order) }
}

export function updateOrder(
  id: string,
  input: OrderInput,
): OrderMutationResult {
  const index = orders.findIndex((order) => order.id === id)
  if (index < 0) {
    return { ok: false, message: 'order tidak ditemukan' }
  }
  if (orders[index].status !== 'draft') {
    return { ok: false, message: 'order tidak dalam status draft' }
  }

  const customer = validateCustomer(input)
  if (!customer.ok) return customer
  const built = buildOrderItems(input.items)
  if (!built.ok) return built
  const pricing = buildOrderPricing(input, built.items)
  if (!pricing.ok) return pricing

  const existing = orders[index]
  const updated: OrderRecord = {
    ...existing,
    customer_name: customer.customerName,
    customer_phone: customer.customerPhone,
    discount_type: pricing.discountType,
    discount_value: pricing.discountValue,
    discount_amount: pricing.discountAmount,
    total: pricing.total,
    items: built.items,
    updated_at: new Date().toISOString(),
  }
  orders = orders.map((order, orderIndex) =>
    orderIndex === index ? updated : order,
  )
  return { ok: true, order: cloneOrder(updated) }
}

function findPaymentIndex(id: string) {
  return payments.findIndex((payment) => payment.id === id)
}

function validateOrderForPayment(order: OrderRecord) {
  if (order.status !== 'draft') return 'order tidak dalam status draft'
  if (order.items.length === 0) return 'order harus memiliki minimal satu item'
  if (order.total <= 0) return 'total order harus lebih besar dari 0'
  for (const item of order.items) {
    const product = getCatalogProductById(item.product_id)
    if (!product || !product.aktif) return 'product tidak aktif'
    if (product.stok < item.jumlah) return 'stok produk tidak mencukupi'
  }
  return null
}

export function createPayment(
  orderId: string,
  input: PaymentInput,
): PaymentMutationResult {
  if (input.metode !== 'cash' && input.metode !== 'qris') {
    return {
      ok: false,
      field: 'metode',
      message: 'metode pembayaran tidak valid',
    }
  }
  const orderIndex = orders.findIndex((order) => order.id === orderId)
  if (orderIndex < 0) {
    return { ok: false, message: 'order tidak ditemukan' }
  }
  const order = orders[orderIndex]
  const orderError = validateOrderForPayment(order)
  if (orderError) {
    return { ok: false, message: orderError }
  }
  if (input.metode === 'qris' && !Number.isInteger(order.total)) {
    return {
      ok: false,
      field: 'metode',
      message: 'total QRIS harus bilangan bulat',
    }
  }
  if (
    payments.some(
      (payment) =>
        payment.order_id === order.id && payment.status === 'pending',
    )
  ) {
    return {
      ok: false,
      field: 'metode',
      message: 'payment pending untuk order ini sudah ada',
    }
  }

  const now = new Date().toISOString()
  const paymentId = crypto.randomUUID()
  const isQris = input.metode === 'qris'
  const payment: PaymentRecord = {
    id: paymentId,
    order_id: order.id,
    metode: input.metode,
    status: 'pending',
    jumlah: order.total,
    reason: null,
    gateway_provider: isQris ? 'midtrans' : null,
    gateway_transaction_id: isQris
      ? `mock-qris-${paymentId.slice(0, 8)}`
      : null,
    gateway_status: isQris ? 'pending' : null,
    qr_string: isQris ? buildQrString(paymentId, order.total) : null,
    qr_image_url: isQris ? buildQrImageUrl(paymentId) : null,
    expires_at: isQris
      ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
      : null,
    paid_at: null,
    created_at: now,
    updated_at: now,
  }
  payments = [clonePayment(payment), ...payments]

  const updatedOrder: OrderRecord = {
    ...order,
    status: 'pending_payment',
    paid_at: null,
    updated_at: now,
  }
  orders = orders.map((item, index) =>
    index === orderIndex ? updatedOrder : item,
  )

  return {
    ok: true,
    payment: clonePayment(payment),
    order: cloneOrder(updatedOrder),
  }
}

export function completePayment(paymentId: string): PaymentMutationResult {
  const paymentIndex = findPaymentIndex(paymentId)
  if (paymentIndex < 0) {
    return { ok: false, message: 'payment tidak ditemukan' }
  }
  const payment = payments[paymentIndex]
  if (payment.metode !== 'cash') {
    return { ok: false, message: 'payment QRIS tidak dapat diselesaikan manual' }
  }
  const orderIndex = orders.findIndex((order) => order.id === payment.order_id)
  if (orderIndex < 0) {
    return { ok: false, message: 'order tidak ditemukan' }
  }
  const order = orders[orderIndex]
  if (payment.status === 'paid') {
    return {
      ok: true,
      payment: clonePayment(payment),
      order: cloneOrder(order),
    }
  }
  if (payment.status !== 'pending') {
    return { ok: false, message: 'payment tidak dalam status pending' }
  }
  if (order.status !== 'pending_payment') {
    return { ok: false, message: 'order tidak menunggu pembayaran' }
  }

  const now = new Date().toISOString()
  const updatedPayment: PaymentRecord = {
    ...payment,
    status: 'paid',
    paid_at: now,
    updated_at: now,
  }
  const updatedOrder: OrderRecord = {
    ...order,
    status: 'paid',
    paid_at: now,
    updated_at: now,
  }
  payments = payments.map((item, index) =>
    index === paymentIndex ? updatedPayment : item,
  )
  orders = orders.map((item, index) =>
    index === orderIndex ? updatedOrder : item,
  )
  return {
    ok: true,
    payment: clonePayment(updatedPayment),
    order: cloneOrder(updatedOrder),
  }
}

export function syncPayment(paymentId: string): PaymentMutationResult {
  const paymentIndex = findPaymentIndex(paymentId)
  if (paymentIndex < 0) {
    return { ok: false, message: 'payment tidak ditemukan' }
  }
  const payment = payments[paymentIndex]
  if (payment.metode !== 'qris') {
    return { ok: false, message: 'payment bukan QRIS' }
  }
  const orderIndex = orders.findIndex((order) => order.id === payment.order_id)
  if (orderIndex < 0) {
    return { ok: false, message: 'order tidak ditemukan' }
  }
  const order = orders[orderIndex]
  if (payment.status === 'paid') {
    return {
      ok: true,
      payment: clonePayment(payment),
      order: cloneOrder(order),
    }
  }
  if (payment.status !== 'pending') {
    return { ok: false, message: 'payment tidak dalam status pending' }
  }
  if (!payment.gateway_provider) {
    return { ok: false, message: 'gateway pembayaran tidak tersedia' }
  }
  if (order.status !== 'pending_payment') {
    return { ok: false, message: 'order tidak menunggu pembayaran' }
  }

  const now = new Date().toISOString()
  const updatedPayment: PaymentRecord = {
    ...payment,
    status: 'paid',
    gateway_status: 'settlement',
    paid_at: now,
    updated_at: now,
  }
  const updatedOrder: OrderRecord = {
    ...order,
    status: 'paid',
    paid_at: now,
    updated_at: now,
  }
  payments = payments.map((item, index) =>
    index === paymentIndex ? updatedPayment : item,
  )
  orders = orders.map((item, index) =>
    index === orderIndex ? updatedOrder : item,
  )
  return {
    ok: true,
    payment: clonePayment(updatedPayment),
    order: cloneOrder(updatedOrder),
  }
}

export function cancelPayment(paymentId: string): PaymentMutationResult {
  const paymentIndex = findPaymentIndex(paymentId)
  if (paymentIndex < 0) {
    return { ok: false, message: 'payment tidak ditemukan' }
  }
  const payment = payments[paymentIndex]
  const orderIndex = orders.findIndex((order) => order.id === payment.order_id)
  if (orderIndex < 0) {
    return { ok: false, message: 'order tidak ditemukan' }
  }
  const order = orders[orderIndex]
  if (payment.status === 'cancelled') {
    return {
      ok: true,
      payment: clonePayment(payment),
      order: cloneOrder(order),
    }
  }
  if (payment.status !== 'pending') {
    return { ok: false, message: 'payment tidak dalam status pending' }
  }

  const now = new Date().toISOString()
  const updatedPayment: PaymentRecord = {
    ...payment,
    status: 'cancelled',
    reason: 'user_cancelled',
    gateway_status:
      payment.metode === 'qris' ? 'cancel' : payment.gateway_status,
    updated_at: now,
  }
  const updatedOrder: OrderRecord =
    order.status === 'pending_payment'
      ? {
          ...order,
          status: 'draft',
          paid_at: null,
          updated_at: now,
        }
      : order
  payments = payments.map((item, index) =>
    index === paymentIndex ? updatedPayment : item,
  )
  orders = orders.map((item, index) =>
    index === orderIndex ? updatedOrder : item,
  )
  return {
    ok: true,
    payment: clonePayment(updatedPayment),
    order: cloneOrder(updatedOrder),
  }
}
