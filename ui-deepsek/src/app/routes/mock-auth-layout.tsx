import { Navigate, Outlet } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout/app-layout'
import { useAuth } from '@/features/auth/hooks/use-auth'

// Demo-only gate based on local session state. No JWT or backend auth exists here.
export function MockAuthLayout() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
