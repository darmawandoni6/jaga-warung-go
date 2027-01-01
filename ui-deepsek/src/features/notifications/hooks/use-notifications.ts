import { useEffect, useState } from 'react'
import { listNotificationsMock } from '@/features/notifications/data/notifications.source'
import type { NotificationItem } from '@/features/notifications/types/notification.types'

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setIsLoading(true)
    setError(null)

    listNotificationsMock()
      .then((response) => {
        if (!active) return
        setNotifications(response.list)
        setTotal(response.total)
      })
      .catch(() => {
        if (!active) return
        setError('Gagal memuat notifikasi')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  return {
    notifications,
    total,
    isLoading,
    error,
    reload: () => setReloadKey((key) => key + 1),
  }
}
