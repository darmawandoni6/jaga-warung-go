import { NavLink } from 'react-router-dom'
import { Archive, BarChart3, Boxes, ChevronDown, CircleDollarSign, LayoutDashboard, Package, ShoppingCart } from 'lucide-react'

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/orders/new', label: 'POS / Kasir', icon: ShoppingCart },
  { to: '/orders', label: 'Orders', icon: Archive },
  { to: '/payments', label: 'Payments', icon: CircleDollarSign },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
]

export function AppNavigation({ onNavigate }: { onNavigate?: () => void }) {
  return <nav aria-label="Navigasi utama" className="flex items-center gap-1 max-xl:flex-col max-xl:items-stretch">
    {items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={onNavigate} className={({ isActive }) => `inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-control px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-xl:justify-start ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon size={17} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
    <details className="group relative max-xl:w-full"><summary className="inline-flex min-h-10 cursor-pointer list-none items-center justify-center gap-2 whitespace-nowrap rounded-control px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary group-open:bg-primary/10 group-open:text-primary max-xl:w-full max-xl:justify-start"><Package size={17} strokeWidth={1.8} /><span>Katalog</span><ChevronDown className="transition-transform group-open:rotate-180" size={14} /></summary><div className="absolute left-0 top-[calc(100%+8px)] z-30 grid min-w-40 gap-1 rounded-control border border-border bg-card p-1 shadow-md max-xl:static max-xl:ml-8 max-xl:mt-1 max-xl:shadow-none"><NavLink onClick={onNavigate} className={({ isActive }) => `flex min-h-10 items-center rounded-control px-3 text-[13px] focus-visible:outline-2 focus-visible:outline-primary ${isActive ? 'bg-primary/10 font-medium text-primary' : 'text-foreground hover:bg-muted'}`} to="/products">Produk</NavLink><NavLink onClick={onNavigate} className={({ isActive }) => `flex min-h-10 items-center rounded-control px-3 text-[13px] focus-visible:outline-2 focus-visible:outline-primary ${isActive ? 'bg-primary/10 font-medium text-primary' : 'text-foreground hover:bg-muted'}`} to="/categories">Kategori</NavLink></div></details>
    <NavLink onClick={onNavigate} to="/debts" className={({ isActive }) => `inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-control px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-xl:justify-start ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><CircleDollarSign size={17} strokeWidth={1.8} /><span>Kasbon</span></NavLink>
    <span className="inline-flex min-h-10 cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded-control px-3 text-[13px] font-medium text-muted-foreground opacity-50 max-xl:justify-start" title="Laporan belum tersedia" aria-disabled="true"><BarChart3 size={17} strokeWidth={1.8} /><span>Laporan</span><small className="text-xs">Segera</small></span>
  </nav>
}
