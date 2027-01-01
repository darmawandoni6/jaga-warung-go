export type NotificationType = 'debt_overdue' | 'low_stock' | 'payment_pending'
export type NotificationSeverity = 'danger' | 'warning' | 'info'

export interface NotificationRecord {
  type: NotificationType
  severity: NotificationSeverity
  title: string
  message: string
  reference_id: string
}
