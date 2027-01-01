import { Navigate, Route, Routes } from 'react-router-dom'
import { MockAuthLayout } from '@/app/routes/mock-auth-layout'
import { ModulePlaceholderPage } from '@/app/routes/module-placeholder-page'
import { NotFoundPage } from '@/app/routes/not-found-page'
import { LoginPage } from '@/features/auth/pages/login-page'
import { CategoriesPage } from '@/features/categories/pages/categories-page'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import { ProductsPage } from '@/features/products/pages/products-page'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<MockAuthLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route
          path="/orders/new"
          element={
            <ModulePlaceholderPage
              title="POS / Kasir"
              description="Workspace kasir untuk membuat order dan menerima pembayaran."
            />
          }
        />
        <Route
          path="/orders"
          element={
            <ModulePlaceholderPage
              title="Orders"
              description="Daftar dan riwayat order pelanggan."
            />
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ModulePlaceholderPage
              title="Order Detail"
              description="Detail order, item, diskon, dan pembayaran terkait."
            />
          }
        />
        <Route
          path="/payments"
          element={
            <ModulePlaceholderPage
              title="Payments"
              description="Daftar pembayaran order secara global."
            />
          }
        />
        <Route
          path="/payments/:id"
          element={
            <ModulePlaceholderPage
              title="Payment Detail"
              description="Detail pembayaran order dan aksi yang tersedia."
            />
          }
        />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route
          path="/inventory"
          element={
            <ModulePlaceholderPage
              title="Inventory"
              description="Ringkasan stok produk."
            />
          }
        />
        <Route
          path="/inventory/adjustments"
          element={
            <ModulePlaceholderPage
              title="Stock Adjustments"
              description="Buat penyesuaian stok dan lihat riwayatnya."
            />
          }
        />
        <Route
          path="/debts"
          element={
            <ModulePlaceholderPage
              title="Debts"
              description="Kelola kasbon pelanggan."
            />
          }
        />
        <Route
          path="/debts/:id"
          element={
            <ModulePlaceholderPage
              title="Debt Detail"
              description="Detail kasbon dan riwayat pembayarannya."
            />
          }
        />
        <Route
          path="/profile"
          element={
            <ModulePlaceholderPage
              title="My Profile"
              description="Lihat dan ubah profil pengguna."
            />
          }
        />
        <Route
          path="/settings"
          element={
            <ModulePlaceholderPage
              title="Store Settings"
              description="Pengaturan identitas toko."
            />
          }
        />
        <Route
          path="/reports"
          element={
            <ModulePlaceholderPage
              title="Reports"
              description="Laporan belum tersedia di backend."
              emptyTitle="Reports belum tersedia"
              emptyDescription="Backend belum menyediakan endpoint laporan. Halaman ini hanya placeholder sampai dukungan laporan ditambahkan."
            />
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
