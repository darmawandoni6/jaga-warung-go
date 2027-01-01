import { useContext } from 'react'
import { ToastContext } from '@/components/shared/toaster/toast-context'

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast harus digunakan di dalam ToasterProvider')
  }
  return context
}
