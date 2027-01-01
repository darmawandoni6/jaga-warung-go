export type NotificationType = 'debt_overdue' | 'low_stock' | 'payment_pending'

export type NotificationSeverity = 'danger' | 'warning' | 'info'

export interface NotificationItem {
  type: NotificationType
  severity: NotificationSeverity
  title: string
  message: string
  reference_id: string
}

export interface NotificationListResponse {
  list: NotificationItem[]
  total: number
}
