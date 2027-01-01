import { buildMockQrImageUrl, buildMockQrString } from '@/lib/mock-qr'
import type {
  DebtInput,
  DebtListQuery,
  DebtListResponse,
  DebtMutationResult,
  DebtPaymentInput,
  DebtPaymentMutationResult,
  DebtPaymentRecord,
  DebtRecord,
  DebtSummary,
} from '@/types/debt.types'

const DEMO_USER_PHONE = '081234567890'

type StoredDebt = Omit<DebtRecord, 'is_overdue'>

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

function clonePayment(payment: DebtPaymentRecord): DebtPaymentRecord {
  return { ...payment }
}

function cloneDebt(debt: StoredDebt): StoredDebt {
  return {
    ...debt,
    payments: debt.payments.map(clonePayment),
  }
}

function todayInJakarta() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function isDebtOverdue(debt: Pick<StoredDebt, 'status' | 'due_date'>) {
  if (debt.status !== 'active') return false
  return debt.due_date < todayInJakarta()
}

function toDebtResponse(
  debt: StoredDebt,
  includePayments = true,
): DebtRecord {
  const payments = includePayments
    ? [...debt.payments]
        .sort((left, right) =>
          right.created_at.localeCompare(left.created_at),
        )
        .map(clonePayment)
    : []
  return {
    ...debt,
    payments,
    is_overdue: isDebtOverdue(debt),
  }
}

function isValidDateString(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

const pendingQrisExpiry = new Date(Date.now() + 20 * 60 * 1000).toISOString()

const seedDebts: StoredDebt[] = [
  {
    id: 'd1b2c3d4-0001-4000-8000-000000000001',
    user_phone: DEMO_USER_PHONE,
    customer_name: 'Ibu Sari',
    customer_phone: '081234567812',
    amount: 200000,
    remaining_amount: 150000,
    due_date: '2026-12-28',
    reason: 'Belanja sembako bulanan',
    status: 'active',
    paid_at: null,
    payments: [
      {
        id: 'e1b2c3d4-0001-4000-8000-000000000001',
        debt_id: 'd1b2c3d4-0001-4000-8000-000000000001',
        amount: 50000,
        metode: 'qris',
        status: 'pending',
        reason: null,
        gateway_provider: 'midtrans',
        gateway_transaction_id: 'mock-qris-debt-50000',
        gateway_status: 'pending',
        qr_string: buildMockQrString(
          'e1b2c3d4-0001-4000-8000-000000000001',
          50000,
        ),
        qr_image_url: buildMockQrImageUrl(
          'e1b2c3d4-0001-4000-8000-000000000001',
        ),
        expires_at: pendingQrisExpiry,
        paid_at: null,
        created_at: '2026-12-29T09:10:00.000Z',
        updated_at: '2026-12-29T09:10:00.000Z',
      },
      {
        id: 'e1b2c3d4-0002-4000-8000-000000000002',
        debt_id: 'd1b2c3d4-0001-4000-8000-000000000001',
        amount: 50000,
        metode: 'cash',
        status: 'paid',
        reason: null,
        gateway_provider: null,
        gateway_transaction_id: null,
        gateway_status: null,
        qr_string: null,
        qr_image_url: null,
        expires_at: null,
        paid_at: '2026-12-15T03:20:00.000Z',
        created_at: '2026-12-15T03:20:00.000Z',
        updated_at: '2026-12-15T03:20:00.000Z',
      },
    ],
    created_at: '2026-12-10T02:00:00.000Z',
    updated_at: '2026-12-29T09:10:00.000Z',
  },
  {
    id: 'd1b2c3d4-0002-4000-8000-000000000002',
    user_phone: DEMO_USER_PHONE,
    customer_name: 'Budi Santoso',
    customer_phone: '081299990000',
    amount: 150000,
    remaining_amount: 150000,
    due_date: '2027-01-15',
    reason: 'Beli rokok dan kopi',
    status: 'active',
    paid_at: null,
    payments: [],
    created_at: '2026-12-22T06:30:00.000Z',
    updated_at: '2026-12-22T06:30:00.000Z',
  },
  {
    id: 'd1b2c3d4-0003-4000-8000-000000000003',
    user_phone: DEMO_USER_PHONE,
    customer_name: 'Rina Lestari',
    customer_phone: '081255501234',
    amount: 85000,
    remaining_amount: 85000,
    due_date: '2027-01-20',
    reason: 'Belanja harian',
    status: 'active',
    paid_at: null,
    payments: [],
    created_at: '2026-12-29T11:05:00.000Z',
    updated_at: '2026-12-29T11:05:00.000Z',
  },
  {
    id: 'd1b2c3d4-0004-4000-8000-000000000004',
    user_phone: DEMO_USER_PHONE,
    customer_name: 'Andi Wijaya',
    customer_phone: '085712345678',
    amount: 120000,
    remaining_amount: 0,
    due_date: '2026-12-20',
    reason: 'Beli perlengkapan sekolah',
    status: 'paid',
    paid_at: '2026-12-18T07:45:00.000Z',
    payments: [
      {
        id: 'e1b2c3d4-0004-4000-8000-000000000004',
        debt_id: 'd1b2c3d4-0004-4000-8000-000000000004',
        amount: 120000,
        metode: 'cash',
        status: 'paid',
        reason: null,
        gateway_provider: null,
        gateway_transaction_id: null,
        gateway_status: null,
        qr_string: null,
        qr_image_url: null,
        expires_at: null,
        paid_at: '2026-12-18T07:45:00.000Z',
        created_at: '2026-12-18T07:45:00.000Z',
        updated_at: '2026-12-18T07:45:00.000Z',
      },
    ],
    created_at: '2026-11-25T04:15:00.000Z',
    updated_at: '2026-12-18T07:45:00.000Z',
  },
  {
    id: 'd1b2c3d4-0005-4000-8000-000000000005',
    user_phone: DEMO_USER_PHONE,
    customer_name: 'Dewi Lestari',
    customer_phone: '081211112222',
    amount: 200000,
    remaining_amount: 0,
    due_date: '2026-12-10',
    reason: 'Kebutuhan dapur',
    status: 'paid',
    paid_at: '2026-12-08T05:30:00.000Z',
    payments: [
      {
        id: 'e1b2c3d4-0005-4000-8000-000000000005',
        debt_id: 'd1b2c3d4-0005-4000-8000-000000000005',
        amount: 200000,
        metode: 'qris',
        status: 'paid',
        reason: null,
        gateway_provider: 'midtrans',
        gateway_transaction_id: 'mock-qris-debt-paid-200000',
        gateway_status: 'settlement',
        qr_string: buildMockQrString(
          'e1b2c3d4-0005-4000-8000-000000000005',
          200000,
        ),
        qr_image_url: buildMockQrImageUrl(
          'e1b2c3d4-0005-4000-8000-000000000005',
        ),
        expires_at: '2026-12-08T05:15:00.000Z',
        paid_at: '2026-12-08T05:30:00.000Z',
        created_at: '2026-12-08T05:00:00.000Z',
        updated_at: '2026-12-08T05:30:00.000Z',
      },
    ],
    created_at: '2026-11-10T03:40:00.000Z',
    updated_at: '2026-12-08T05:30:00.000Z',
  },
]

let debts = seedDebts.map(cloneDebt)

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

export function listDebts(query: DebtListQuery): DebtListResponse {
  const search = query.search?.trim().toLowerCase() ?? ''
  const filtered = debts
    .filter((debt) => {
      if (debt.user_phone !== DEMO_USER_PHONE) return false
      if (query.status && debt.status !== query.status) return false
      if (!search) return true
      return (
        debt.customer_name.toLowerCase().includes(search) ||
        debt.customer_phone.toLowerCase().includes(search)
      )
    })
    .sort((left, right) => right.created_at.localeCompare(left.created_at))

  const result = paginate(filtered, query.page, query.per_page)
  return {
    ...result,
    list: result.list.map((debt) => toDebtResponse(debt, false)),
  }
}

export function getDebt(id: string): DebtRecord | null {
  const debt = debts.find(
    (item) => item.id === id && item.user_phone === DEMO_USER_PHONE,
  )
  return debt ? toDebtResponse(debt) : null
}

export function getDebtSummary(): DebtSummary {
  const owned = debts.filter((debt) => debt.user_phone === DEMO_USER_PHONE)
  const totalCreated = owned.reduce((sum, debt) => sum + debt.amount, 0)
  const totalRemaining = owned.reduce(
    (sum, debt) => sum + debt.remaining_amount,
    0,
  )
  return {
    total_outstanding: roundCurrency(totalRemaining),
    total_created: roundCurrency(totalCreated),
    total_paid: roundCurrency(totalCreated - totalRemaining),
  }
}

export function createDebt(input: DebtInput): DebtMutationResult {
  const customerName = input.customer_name.trim()
  if (!customerName) {
    return {
      ok: false,
      field: 'customer_name',
      message: 'nama pelanggan wajib diisi',
    }
  }
  if (customerName.length > 200) {
    return {
      ok: false,
      field: 'customer_name',
      message: 'nama pelanggan maksimal 200 karakter',
    }
  }

  const customerPhone = input.customer_phone.trim()
  if (!customerPhone) {
    return {
      ok: false,
      field: 'customer_phone',
      message: 'telepon pelanggan wajib diisi',
    }
  }
  if (customerPhone.length > 20) {
    return {
      ok: false,
      field: 'customer_phone',
      message: 'telepon pelanggan maksimal 20 karakter',
    }
  }

  if (
    !Number.isFinite(input.amount) ||
    input.amount <= 0
  ) {
    return {
      ok: false,
      field: 'amount',
      message: 'jumlah utang harus lebih besar dari 0',
    }
  }

  const dueDate = input.due_date.trim()
  if (!isValidDateString(dueDate)) {
    return {
      ok: false,
      field: 'due_date',
      message: 'tanggal target lunas tidak valid',
    }
  }

  const rawReason = input.reason?.trim() ?? ''
  if (rawReason.length > 255) {
    return {
      ok: false,
      field: 'reason',
      message: 'alasan maksimal 255 karakter',
    }
  }

  const now = new Date().toISOString()
  const amount = roundCurrency(input.amount)
  const debt: StoredDebt = {
    id: crypto.randomUUID(),
    user_phone: DEMO_USER_PHONE,
    customer_name: customerName,
    customer_phone: customerPhone,
    amount,
    remaining_amount: amount,
    due_date: dueDate,
    reason: rawReason ? rawReason : null,
    status: 'active',
    paid_at: null,
    payments: [],
    created_at: now,
    updated_at: now,
  }
  debts = [debt, ...debts]
  return { ok: true, debt: toDebtResponse(debt) }
}

function messageForMissingDebt() {
  return 'utang tidak ditemukan'
}

export function createDebtPayment(
  debtId: string,
  input: DebtPaymentInput,
): DebtPaymentMutationResult {
  if (input.metode !== 'cash' && input.metode !== 'qris') {
    return {
      ok: false,
      field: 'metode',
      message: 'metode pembayaran tidak valid',
    }
  }

  const debtIndex = debts.findIndex(
    (debt) => debt.id === debtId && debt.user_phone === DEMO_USER_PHONE,
  )
  if (debtIndex < 0) {
    return { ok: false, message: messageForMissingDebt() }
  }
  const debt = debts[debtIndex]
  if (debt.status === 'paid') {
    return {
      ok: false,
      field: 'amount',
      message: 'utang sudah lunas',
    }
  }
  if (
    !Number.isFinite(input.amount) ||
    input.amount <= 0 ||
    Math.round(input.amount * 100) > Math.round(debt.remaining_amount * 100)
  ) {
    return {
      ok: false,
      field: 'amount',
      message: 'jumlah cicilan tidak valid',
    }
  }
  if (input.metode === 'qris' && !Number.isInteger(input.amount)) {
    return {
      ok: false,
      field: 'amount',
      message: 'jumlah cicilan QRIS harus bilangan bulat',
    }
  }
  if (
    input.metode === 'qris' &&
    debt.payments.some((payment) => payment.status === 'pending')
  ) {
    return {
      ok: false,
      message: 'pembayaran pending untuk utang ini sudah ada',
    }
  }

  const now = new Date().toISOString()
  const paymentId = crypto.randomUUID()
  const amount = roundCurrency(input.amount)

  if (input.metode === 'cash') {
    const payment: DebtPaymentRecord = {
      id: paymentId,
      debt_id: debt.id,
      amount,
      metode: 'cash',
      status: 'paid',
      reason: null,
      gateway_provider: null,
      gateway_transaction_id: null,
      gateway_status: null,
      qr_string: null,
      qr_image_url: null,
      expires_at: null,
      paid_at: now,
      created_at: now,
      updated_at: now,
    }
    const remaining = Math.max(
      0,
      roundCurrency(debt.remaining_amount - amount),
    )
    const isPaid = remaining === 0
    const updatedDebt: StoredDebt = {
      ...debt,
      remaining_amount: remaining,
      status: isPaid ? 'paid' : 'active',
      paid_at: isPaid ? now : debt.paid_at,
      payments: [payment, ...debt.payments.map(clonePayment)],
      updated_at: now,
    }
    debts = debts.map((item, index) =>
      index === debtIndex ? updatedDebt : item,
    )
    return {
      ok: true,
      payment: clonePayment(payment),
      debt: toDebtResponse(updatedDebt),
    }
  }

  const payment: DebtPaymentRecord = {
    id: paymentId,
    debt_id: debt.id,
    amount,
    metode: 'qris',
    status: 'pending',
    reason: null,
    gateway_provider: 'midtrans',
    gateway_transaction_id: `mock-qris-${paymentId.slice(0, 8)}`,
    gateway_status: 'pending',
    qr_string: buildMockQrString(paymentId, amount),
    qr_image_url: buildMockQrImageUrl(paymentId),
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    paid_at: null,
    created_at: now,
    updated_at: now,
  }
  const updatedDebt: StoredDebt = {
    ...debt,
    payments: [payment, ...debt.payments.map(clonePayment)],
    updated_at: now,
  }
  debts = debts.map((item, index) =>
    index === debtIndex ? updatedDebt : item,
  )
  return {
    ok: true,
    payment: clonePayment(payment),
    debt: toDebtResponse(updatedDebt),
  }
}

export function syncDebtPayment(
  debtId: string,
  paymentId: string,
): DebtPaymentMutationResult {
  const debtIndex = debts.findIndex(
    (debt) => debt.id === debtId && debt.user_phone === DEMO_USER_PHONE,
  )
  if (debtIndex < 0) {
    return { ok: false, message: messageForMissingDebt() }
  }
  const debt = debts[debtIndex]
  const paymentIndex = debt.payments.findIndex(
    (payment) => payment.id === paymentId,
  )
  if (paymentIndex < 0) {
    return { ok: false, message: 'pembayaran utang tidak ditemukan' }
  }
  const payment = debt.payments[paymentIndex]
  if (payment.metode !== 'qris') {
    return { ok: false, message: 'pembayaran utang bukan QRIS' }
  }
  if (!payment.gateway_provider) {
    return {
      ok: false,
      message: 'gateway pembayaran tidak tersedia',
    }
  }
  if (payment.status === 'paid') {
    return {
      ok: true,
      payment: clonePayment(payment),
      debt: toDebtResponse(debt),
    }
  }
  if (payment.status !== 'pending') {
    return {
      ok: false,
      message: 'pembayaran utang tidak dalam status pending',
    }
  }
  if (
    Math.round(payment.amount * 100) >
    Math.round(debt.remaining_amount * 100)
  ) {
    return {
      ok: false,
      field: 'amount',
      message: 'jumlah cicilan tidak valid',
    }
  }

  const now = new Date().toISOString()
  const updatedPayment: DebtPaymentRecord = {
    ...payment,
    status: 'paid',
    gateway_status: 'settlement',
    paid_at: now,
    updated_at: now,
  }
  const remaining = Math.max(
    0,
    roundCurrency(debt.remaining_amount - payment.amount),
  )
  const isPaid = remaining === 0
  const updatedDebt: StoredDebt = {
    ...debt,
    remaining_amount: remaining,
    status: isPaid ? 'paid' : 'active',
    paid_at: isPaid ? now : debt.paid_at,
    payments: debt.payments.map((item, index) =>
      index === paymentIndex ? updatedPayment : clonePayment(item),
    ),
    updated_at: now,
  }
  debts = debts.map((item, index) =>
    index === debtIndex ? updatedDebt : item,
  )
  return {
    ok: true,
    payment: clonePayment(updatedPayment),
    debt: toDebtResponse(updatedDebt),
  }
}

export function cancelDebtPayment(
  debtId: string,
  paymentId: string,
): DebtPaymentMutationResult {
  const debtIndex = debts.findIndex(
    (debt) => debt.id === debtId && debt.user_phone === DEMO_USER_PHONE,
  )
  if (debtIndex < 0) {
    return { ok: false, message: messageForMissingDebt() }
  }
  const debt = debts[debtIndex]
  const paymentIndex = debt.payments.findIndex(
    (payment) => payment.id === paymentId,
  )
  if (paymentIndex < 0) {
    return { ok: false, message: 'pembayaran utang tidak ditemukan' }
  }
  const payment = debt.payments[paymentIndex]
  if (payment.status === 'cancelled') {
    return {
      ok: true,
      payment: clonePayment(payment),
      debt: toDebtResponse(debt),
    }
  }
  if (payment.status !== 'pending') {
    return {
      ok: false,
      message: 'pembayaran utang tidak dalam status pending',
    }
  }

  const now = new Date().toISOString()
  const updatedPayment: DebtPaymentRecord = {
    ...payment,
    status: 'cancelled',
    reason: 'user_cancelled',
    gateway_status:
      payment.metode === 'qris' ? 'cancel' : payment.gateway_status,
    updated_at: now,
  }
  const updatedDebt: StoredDebt = {
    ...debt,
    payments: debt.payments.map((item, index) =>
      index === paymentIndex ? updatedPayment : clonePayment(item),
    ),
    updated_at: now,
  }
  debts = debts.map((item, index) =>
    index === debtIndex ? updatedDebt : item,
  )
  return {
    ok: true,
    payment: clonePayment(updatedPayment),
    debt: toDebtResponse(updatedDebt),
  }
}
