import type { ReactNode } from 'react'
import { AuthProvider } from '@/app/providers/auth-provider'
import { ToasterProvider } from '@/components/shared/toaster/toaster-provider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToasterProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToasterProvider>
  )
}
