import { buildMockNotifications } from '@/features/notifications/data/notifications.mock'
import type { NotificationListResponse } from '@/features/notifications/types/notification.types'

// Future integration point: replace this mock with the API data source.
export async function listNotificationsMock(): Promise<NotificationListResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 220))
  return buildMockNotifications()
}
