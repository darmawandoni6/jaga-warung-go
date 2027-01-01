import { NavLink } from 'react-router-dom'
import { Archive, BarChart3, Boxes, ChevronDown, CircleDollarSign, LayoutDashboard, Package, ShoppingCart } from 'lucide-react'

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/orders/new', label: 'POS / Kasir', icon: ShoppingCart },
  { to: '/orders', label: 'Orders', icon: Archive },
  { to: '/payments', label: 'Payments', icon: CircleDollarSign },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
]

export function AppNavigation() {
  return <nav aria-label="Navigasi utama" className="nav-links">
    {items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
    <details className="catalog-nav"><summary className="nav-link"><Package size={17} strokeWidth={1.8} /><span>Katalog</span><ChevronDown size={14} /></summary><div className="catalog-menu"><NavLink to="/products">Produk</NavLink><NavLink to="/categories">Kategori</NavLink></div></details>
    <NavLink to="/debts" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><CircleDollarSign size={17} strokeWidth={1.8} /><span>Kasbon</span></NavLink>
    <span className="nav-link nav-disabled" title="Laporan belum tersedia"><BarChart3 size={17} strokeWidth={1.8} /><span>Laporan</span><small>Segera</small></span>
  </nav>
}
