import { notificationMock } from '@/features/notifications/data/notifications.mock'
import type { NotificationRecord } from '@/features/notifications/types/notification.types'

export function listNotifications(): NotificationRecord[] {
  return notificationMock.map((notification) => ({ ...notification }))
}
