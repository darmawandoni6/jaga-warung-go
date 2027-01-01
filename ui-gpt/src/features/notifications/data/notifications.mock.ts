import type { NotificationRecord } from '@/features/notifications/types/notification.types'

export const notificationMock: NotificationRecord[] = [
  { type: 'debt_overdue', severity: 'danger', title: 'Kasbon jatuh tempo', message: 'Ibu Sari memiliki saldo Rp 150.000 yang melewati jatuh tempo.', reference_id: 'd1b2c3d4-0001-4000-8000-000000000001' },
  { type: 'low_stock', severity: 'warning', title: 'Stok menipis', message: 'Beras Premium 5kg tersisa 4 pcs (minimum 10).', reference_id: 'a1b2c3d4-0001-4000-8000-000000000001' },
  { type: 'payment_pending', severity: 'info', title: 'Pembayaran menunggu', message: 'Pembayaran QRIS pesanan Andi Wijaya masih menunggu.', reference_id: 'c1b2c3d4-0001-4000-8000-000000000001' },
]
