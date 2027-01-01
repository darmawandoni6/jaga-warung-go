import { CircleAlert } from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { useAuth } from '@/features/auth/auth-context'
import { LoginPage } from '@/features/auth/pages/login-page'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { ProductsPage } from '@/features/products/pages/products-page'
import { CategoriesPage } from '@/features/categories/pages/categories-page'
import { PosPage } from '@/features/orders/pages/pos-page'
import { OrdersPage } from '@/features/orders/pages/orders-page'
import { OrderDetailPage } from '@/features/orders/pages/order-detail-page'
import { PaymentsPage } from '@/features/payments/pages/payments-page'
import { PaymentDetailPage } from '@/features/payments/pages/payment-detail-page'
import { InventoryPage } from '@/features/inventory/pages/inventory-page'
import { AdjustmentsPage } from '@/features/inventory/pages/adjustments-page'
import { DebtsPage } from '@/features/debts/pages/debts-page'
import { DebtDetailPage } from '@/features/debts/pages/debt-detail-page'
import { ProfilePage } from '@/features/profile/pages/profile-page'
import { StoreSettingsPage } from '@/features/profile/pages/store-settings-page'

function PlaceholderPage({ path, notFound = false }: { path: string; notFound?: boolean }) {
  const label = path === '/orders/new' ? 'POS / Kasir' : path === '/orders' ? 'Orders' : path === '/payments' ? 'Payments' : path === '/inventory' ? 'Inventory' : path === '/products' ? 'Produk' : path === '/categories' ? 'Kategori' : path === '/debts' ? 'Kasbon' : path === '/profile' ? 'Profil Saya' : path === '/settings' ? 'Pengaturan Toko' : path === '/reports' ? 'Laporan' : 'Halaman tidak ditemukan'
  const title = notFound ? 'Halaman tidak ditemukan' : label
  const description = notFound ? 'Alamat yang dibuka tidak tersedia. Kembali ke Dashboard untuk melanjutkan.' : path === '/reports' ? 'Laporan belum tersedia pada prototipe ini.' : 'Modul ini belum termasuk checkpoint implementasi saat ini.'
  return <section className="mx-auto flex min-h-[60vh] max-w-[480px] flex-col items-center justify-center rounded-card border border-border bg-card p-8 text-center"><div className="mb-4 grid size-12 place-items-center rounded-control bg-muted text-muted-foreground"><CircleAlert size={20} /></div><span className="text-xs text-muted-foreground">{notFound ? '404' : 'BELUM TERSEDIA'}</span><h1 className="mt-1 text-xl font-semibold">{title}</h1><p className="mt-2 text-[13px] text-muted-foreground">{description}</p><Link to="/dashboard" className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90">Kembali ke Dashboard</Link></section>
}

export function AppRoutes() {
  const location = useLocation()
  const { user } = useAuth()
  const routeElement = (path: string) => <AppLayout><PlaceholderPage path={path} /></AppLayout>

  return <Routes>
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
    <Route path="*" element={<AppLayout><PlaceholderPage path={location.pathname} notFound /></AppLayout>} />
  </Routes>
}
