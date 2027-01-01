import {
  Bell,
  ChevronRight,
  CreditCard,
  HandCoins,
  PackageSearch,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { useNotifications } from '@/features/notifications/hooks/use-notifications'
import { getNotificationTarget } from '@/features/notifications/lib/notification-target'
import type {
  NotificationSeverity,
  NotificationType,
} from '@/features/notifications/types/notification.types'

const severityClasses: Record<NotificationSeverity, string> = {
  danger: 'bg-destructive/10 text-destructive',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-primary/10 text-primary',
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case 'debt_overdue':
      return HandCoins
    case 'low_stock':
      return PackageSearch
    case 'payment_pending':
      return CreditCard
    default:
      return Bell
  }
}

export function NotificationMenu() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { notifications, total, isLoading, error, reload } = useNotifications()

  const handleSelect = (item: (typeof notifications)[number]) => {
    setOpen(false)
    navigate(getNotificationTarget(item))
  }

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      contentClassName="w-[360px] max-w-[calc(100vw-2rem)] p-0"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          aria-label={
            total > 0 ? `Notifikasi, ${total} item` : 'Notifikasi'
          }
          className="relative rounded-full"
        >
          <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
          {total > 0 ? (
            <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-card bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
              {total > 99 ? '99+' : total}
            </span>
          ) : null}
        </Button>
      }
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
        <Badge variant="neutral">{total}</Badge>
      </div>

      <div className="max-h-[380px] overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4 p-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex items-start gap-3">
                <Skeleton className="h-9 w-9 rounded-control" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!isLoading && error ? (
          <div className="px-4 py-6 text-center">
            <p className="text-[13px] text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={reload}
            >
              Coba lagi
            </Button>
          </div>
        ) : null}

        {!isLoading && !error && notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="Tidak ada notifikasi"
            description="Notifikasi akan muncul saat ada kasbon jatuh tempo, stok menipis, atau pembayaran menunggu."
          />
        ) : null}

        {!isLoading && !error && notifications.length > 0 ? (
          <ul className="divide-y divide-border">
            {notifications.map((item) => {
              const Icon = getNotificationIcon(item.type)
              return (
                <li key={`${item.type}-${item.reference_id}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${severityClasses[item.severity]}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                        {item.message}
                      </span>
                    </span>
                    <ChevronRight
                      className="mt-1 h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </Popover>
  )
}
