import { lazy, Suspense } from 'react'
import { CircleAlert } from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { LoadingState } from '@/components/shared/loading-state'
import { useAuth } from '@/features/auth/auth-context'

const LoginPage = lazy(() => import('@/features/auth/pages/login-page').then((module) => ({ default: module.LoginPage })))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/dashboard-page').then((module) => ({ default: module.DashboardPage })))
const ProductsPage = lazy(() => import('@/features/products/pages/products-page').then((module) => ({ default: module.ProductsPage })))
const CategoriesPage = lazy(() => import('@/features/categories/pages/categories-page').then((module) => ({ default: module.CategoriesPage })))
const PosPage = lazy(() => import('@/features/orders/pages/pos-page').then((module) => ({ default: module.PosPage })))
const OrdersPage = lazy(() => import('@/features/orders/pages/orders-page').then((module) => ({ default: module.OrdersPage })))
const OrderDetailPage = lazy(() => import('@/features/orders/pages/order-detail-page').then((module) => ({ default: module.OrderDetailPage })))
const PaymentsPage = lazy(() => import('@/features/payments/pages/payments-page').then((module) => ({ default: module.PaymentsPage })))
const PaymentDetailPage = lazy(() => import('@/features/payments/pages/payment-detail-page').then((module) => ({ default: module.PaymentDetailPage })))
const InventoryPage = lazy(() => import('@/features/inventory/pages/inventory-page').then((module) => ({ default: module.InventoryPage })))
const AdjustmentsPage = lazy(() => import('@/features/inventory/pages/adjustments-page').then((module) => ({ default: module.AdjustmentsPage })))
const DebtsPage = lazy(() => import('@/features/debts/pages/debts-page').then((module) => ({ default: module.DebtsPage })))
const DebtDetailPage = lazy(() => import('@/features/debts/pages/debt-detail-page').then((module) => ({ default: module.DebtDetailPage })))
const ProfilePage = lazy(() => import('@/features/profile/pages/profile-page').then((module) => ({ default: module.ProfilePage })))
const StoreSettingsPage = lazy(() => import('@/features/profile/pages/store-settings-page').then((module) => ({ default: module.StoreSettingsPage })))

function PlaceholderPage({ path, notFound = false, authenticated = true }: { path: string; notFound?: boolean; authenticated?: boolean }) {
  const title = notFound ? 'Halaman tidak ditemukan' : path === '/reports' ? 'Laporan' : 'Halaman tidak tersedia'
  const description = notFound ? 'Alamat yang dibuka tidak tersedia. Kembali ke halaman utama untuk melanjutkan.' : 'Laporan belum tersedia pada prototipe ini.'
  const homePath = authenticated ? '/dashboard' : '/login'
  const homeLabel = authenticated ? 'Kembali ke Dashboard' : 'Masuk ke aplikasi'
  return <section className="mx-auto flex min-h-[60vh] max-w-[480px] flex-col items-center justify-center rounded-card border border-border bg-card p-8 text-center"><div className="mb-4 grid size-12 place-items-center rounded-control bg-muted text-muted-foreground"><CircleAlert size={20} /></div><span className="text-xs text-muted-foreground">{notFound ? '404' : 'BELUM TERSEDIA'}</span><h1 className="mt-1 text-xl font-semibold">{title}</h1><p className="mt-2 text-[13px] text-muted-foreground">{description}</p><Link to={homePath} className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90">{homeLabel}</Link></section>
}

export function AppRoutes() {
  const location = useLocation()
  const { user } = useAuth()
  const routeElement = (path: string) => <AppLayout><PlaceholderPage path={path} /></AppLayout>

  return <Suspense fallback={<div className="grid min-h-screen place-items-center bg-background"><LoadingState /></div>}>
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="/dashboard" element={<AppLayout><DashboardPage /></AppLayout>} />
      <Route path="/orders/new" element={<AppLayout workspace><PosPage /></AppLayout>} />
      <Route path="/orders" element={<AppLayout><OrdersPage /></AppLayout>} />
      <Route path="/orders/:id" element={<AppLayout><OrderDetailPage /></AppLayout>} />
      <Route path="/payments" element={<AppLayout><PaymentsPage /></AppLayout>} />
      <Route path="/payments/:id" element={<AppLayout><PaymentDetailPage /></AppLayout>} />
      <Route path="/products" element={<AppLayout><ProductsPage /></AppLayout>} />
      <Route path="/categories" element={<AppLayout><CategoriesPage /></AppLayout>} />
      <Route path="/inventory" element={<AppLayout><InventoryPage /></AppLayout>} />
      <Route path="/inventory/adjustments" element={<AppLayout><AdjustmentsPage /></AppLayout>} />
      <Route path="/debts" element={<AppLayout><DebtsPage /></AppLayout>} />
      <Route path="/debts/:id" element={<AppLayout><DebtDetailPage /></AppLayout>} />
      <Route path="/profile" element={<AppLayout><ProfilePage /></AppLayout>} />
      <Route path="/settings" element={<AppLayout><StoreSettingsPage /></AppLayout>} />
      <Route path="/reports" element={routeElement('/reports')} />
      <Route path="*" element={user ? <AppLayout><PlaceholderPage path={location.pathname} notFound /></AppLayout> : <PlaceholderPage path={location.pathname} notFound authenticated={false} />} />
    </Routes>
  </Suspense>
}
