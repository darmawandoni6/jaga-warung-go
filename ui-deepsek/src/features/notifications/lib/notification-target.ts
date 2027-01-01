import type { NotificationItem } from '@/features/notifications/types/notification.types'

export function getNotificationTarget(item: NotificationItem) {
  switch (item.type) {
    case 'debt_overdue':
      return `/debts/${item.reference_id}`
    case 'low_stock':
      return `/products?highlight=${item.reference_id}`
    case 'payment_pending':
      return `/payments/${item.reference_id}`
    default:
      return '/dashboard'
  }
}
