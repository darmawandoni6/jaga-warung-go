import { Clock } from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { useAuth } from '@/features/auth/auth-context'
import { LoginPage } from '@/features/auth/pages/login-page'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { ProductsPage } from '@/features/products/pages/products-page'
import { CategoriesPage } from '@/features/categories/pages/categories-page'

function PlaceholderPage({ path }: { path: string }) {
  const label = path === '/orders/new' ? 'POS / Kasir' : path === '/orders' ? 'Orders' : path === '/payments' ? 'Payments' : path === '/inventory' ? 'Inventory' : path === '/products' ? 'Produk' : path === '/categories' ? 'Kategori' : path === '/debts' ? 'Kasbon' : path === '/profile' ? 'Profil Saya' : path === '/settings' ? 'Pengaturan Toko' : 'Halaman tidak ditemukan'
  return <section className="mx-auto flex min-h-[60vh] max-w-[480px] flex-col items-center justify-center rounded-card border border-border bg-card p-8 text-center"><div className="mb-4 grid size-12 place-items-center rounded-control bg-primary/10 text-primary"><Clock size={20} /></div><span className="text-xs text-muted-foreground">MODUL BERIKUTNYA</span><h1>{label}</h1><p>Fondasi dan dashboard sedang disiapkan untuk ditinjau. Modul ini belum masuk cakupan implementasi saat ini.</p><Link to="/dashboard" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border px-4 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60 border-transparent bg-primary text-white hover:bg-primary/90">Kembali ke Dashboard</Link></section>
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
    <Route path="/products" element={<AppLayout><ProductsPage /></AppLayout>} />
    <Route path="/categories" element={<AppLayout><CategoriesPage /></AppLayout>} />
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
