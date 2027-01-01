import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/types/order.types'

type StatusVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'info'

interface StatusMeta {
  label: string
  variant: StatusVariant
}

const orderStatusMeta: Record<OrderStatus, StatusMeta> = {
  draft: { label: 'Draft', variant: 'neutral' },
  pending_payment: { label: 'Pending Payment', variant: 'warning' },
  paid: { label: 'Paid', variant: 'success' },
}

const paymentStatusMeta: Record<PaymentStatus, StatusMeta> = {
  pending: { label: 'Pending', variant: 'warning' },
  paid: { label: 'Paid', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  expired: { label: 'Expired', variant: 'warning' },
  failed: { label: 'Failed', variant: 'danger' },
}

export function getOrderStatusMeta(status: OrderStatus): StatusMeta {
  return orderStatusMeta[status]
}

export function getPaymentStatusMeta(status: PaymentStatus): StatusMeta {
  return paymentStatusMeta[status]
}

export function getPaymentMethodLabel(method: PaymentMethod) {
  return method === 'qris' ? 'QRIS' : 'Cash'
}

export function getDiscountTypeLabel(type: 'nominal' | 'percent') {
  return type === 'percent' ? 'Persen' : 'Nominal'
}

export function formatOrderReference(id: string) {
  const compact = id.replace(/-/g, '').toUpperCase()
  return `#${compact.slice(0, 4)}-${compact.slice(-4)}`
}

export function formatPaymentReference(id: string) {
  const compact = id.replace(/-/g, '').toUpperCase()
  return `#${compact.slice(0, 4)}-${compact.slice(-4)}`
}

export function formatPaymentReason(reason: string) {
  const labels: Record<string, string> = {
    user_cancelled: 'Dibatalkan pengguna',
    gateway_charge_failed: 'Gagal membuat tagihan QRIS',
    midtrans_expired: 'Kedaluwarsa di Midtrans',
    midtrans_cancelled: 'Dibatalkan di Midtrans',
    midtrans_failure: 'Gagal di Midtrans',
  }
  return labels[reason] ?? reason
}
