import type {
  NotificationItem,
  NotificationListResponse,
} from '@/features/notifications/types/notification.types'
import { formatCurrency } from '@/lib/format'

const mockLowStockProducts = [
  {
    product_id: 'a1b2c3d4-0001-4000-8000-000000000001',
    name: 'Beras Premium 5kg',
    stok: 4,
    stok_minimum: 10,
    satuan: 'karung',
  },
  {
    product_id: 'a1b2c3d4-0002-4000-8000-000000000002',
    name: 'Indomie Goreng',
    stok: 12,
    stok_minimum: 24,
    satuan: 'dus',
  },
  {
    product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
    name: 'Kopi Bubuk 200g',
    stok: 5,
    stok_minimum: 8,
    satuan: 'bungkus',
  },
]

const mockOverdueDebts = [
  {
    debt_id: 'd1b2c3d4-0001-4000-8000-000000000001',
    customer_name: 'Ibu Sari',
    remaining_amount: 150000,
    due_date: '2026-12-28',
  },
]

const mockPendingPayments = [
  {
    payment_id: 'c1b2c3d4-0001-4000-8000-000000000001',
    metode: 'qris',
    amount: 85000,
  },
  {
    payment_id: 'c1b2c3d4-0002-4000-8000-000000000002',
    metode: 'cash',
    amount: 42000,
  },
]

// Mirrors GET /api/v1/notifications: derived on request, max 10 per type.
export function buildMockNotifications(): NotificationListResponse {
  const list: NotificationItem[] = []

  for (const debt of mockOverdueDebts) {
    list.push({
      type: 'debt_overdue',
      severity: 'danger',
      title: 'Kasbon jatuh tempo',
      message: `Kasbon ${debt.customer_name} sebesar ${formatCurrency(debt.remaining_amount)} jatuh tempo ${debt.due_date}`,
      reference_id: debt.debt_id,
    })
  }

  for (const product of mockLowStockProducts) {
    list.push({
      type: 'low_stock',
      severity: 'warning',
      title: 'Stok menipis',
      message: `Stok ${product.name} tersisa ${product.stok} ${product.satuan} (minimum ${product.stok_minimum})`,
      reference_id: product.product_id,
    })
  }

  for (const payment of mockPendingPayments) {
    list.push({
      type: 'payment_pending',
      severity: 'info',
      title: 'Pembayaran menunggu',
      message: `Pembayaran ${payment.metode.toUpperCase()} sebesar ${formatCurrency(payment.amount)} menunggu diselesaikan`,
      reference_id: payment.payment_id,
    })
  }

  return { list, total: list.length }
}
