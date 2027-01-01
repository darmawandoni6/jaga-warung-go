import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { useAuth } from '@/features/auth/auth-context'
import { LoginPage } from '@/features/auth/pages/login-page'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'

function PlaceholderPage({ path }: { path: string }) {
  const label = path === '/orders/new' ? 'POS / Kasir' : path === '/orders' ? 'Orders' : path === '/payments' ? 'Payments' : path === '/inventory' ? 'Inventory' : path === '/products' ? 'Produk' : path === '/categories' ? 'Kategori' : path === '/debts' ? 'Kasbon' : path === '/profile' ? 'Profil Saya' : path === '/settings' ? 'Pengaturan Toko' : 'Halaman tidak ditemukan'
  return <section className="placeholder-page"><div className="placeholder-symbol">✦</div><span className="page-eyebrow">MODUL BERIKUTNYA</span><h1>{label}</h1><p>Fondasi dan dashboard sedang disiapkan untuk ditinjau. Modul ini belum masuk cakupan implementasi saat ini.</p><a href="/dashboard" className="button primary">Kembali ke Dashboard</a></section>
}

export function AppRoutes() {
  const location = useLocation()
  const { user } = useAuth()
  const routeElement = (path: string) => <AppLayout><PlaceholderPage path={path} /></AppLayout>

  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
    <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    <Route path="/dashboard" element={<AppLayout><DashboardPage /></AppLayout>} />
    <Route path="/orders/new" element={routeElement('/orders/new')} />
    <Route path="/orders" element={routeElement('/orders')} />
    <Route path="/orders/:id" element={routeElement('/orders')} />
    <Route path="/payments" element={routeElement('/payments')} />
    <Route path="/payments/:id" element={routeElement('/payments')} />
    <Route path="/products" element={routeElement('/products')} />
    <Route path="/categories" element={routeElement('/categories')} />
    <Route path="/inventory" element={routeElement('/inventory')} />
    <Route path="/inventory/adjustments" element={routeElement('/inventory')} />
    <Route path="/debts" element={routeElement('/debts')} />
    <Route path="/debts/:id" element={routeElement('/debts')} />
    <Route path="/profile" element={routeElement('/profile')} />
    <Route path="/settings" element={routeElement('/settings')} />
    <Route path="/reports" element={routeElement('/reports')} />
    <Route path="*" element={<AppLayout><PlaceholderPage path={location.pathname} /></AppLayout>} />
  </Routes>
}
