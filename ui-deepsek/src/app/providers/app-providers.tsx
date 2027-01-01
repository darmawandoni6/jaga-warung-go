import type { ReactNode } from 'react'
import { ToasterProvider } from '@/components/shared/toaster/toaster-provider'
import { AuthProvider } from '@/app/providers/auth-provider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToasterProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToasterProvider>
  )
}
