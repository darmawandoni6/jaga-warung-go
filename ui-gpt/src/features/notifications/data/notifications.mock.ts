import type { NotificationRecord } from '@/features/notifications/types/notification.types'

export const notificationMock: NotificationRecord[] = [
  { type: 'debt_overdue', severity: 'danger', title: 'Kasbon jatuh tempo', message: 'Siti Aminah memiliki saldo Rp 250.000 yang melewati jatuh tempo.', reference_id: 'debt-001' },
  { type: 'low_stock', severity: 'warning', title: 'Stok menipis', message: 'Susu UHT Cokelat 1 L tersisa 3 pcs (minimum 10).', reference_id: 'prd-006' },
  { type: 'payment_pending', severity: 'info', title: 'Pembayaran menunggu', message: 'Pembayaran QRIS pesanan ORD-2026-0184 masih menunggu.', reference_id: 'payment-001' },
]
