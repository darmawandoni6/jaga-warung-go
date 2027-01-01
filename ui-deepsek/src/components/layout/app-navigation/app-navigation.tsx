import {
  CreditCard,
  HandCoins,
  LayoutDashboard,
  LibraryBig,
  PackageSearch,
  ReceiptText,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'

interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

const primaryLinks: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'POS / Kasir', href: '/orders/new', icon: ShoppingCart },
  { label: 'Orders', href: '/orders', icon: ReceiptText },
  { label: 'Payments', href: '/payments', icon: CreditCard },
  { label: 'Inventory', href: '/inventory', icon: PackageSearch },
]

const catalogLinks: NavItem[] = [
  { label: 'Products', href: '/products', icon: PackageSearch },
  { label: 'Categories', href: '/categories', icon: LibraryBig },
]

const debtLink: NavItem = {
  label: 'Debts',
  href: '/debts',
  icon: HandCoins,
}

function isPathActive(pathname: string, href: string) {
  if (href === '/dashboard') {
    return pathname === '/' || pathname === '/dashboard'
  }
  if (href === '/orders/new') {
    return pathname === '/orders/new'
  }
  if (href === '/orders') {
    return (
      pathname === '/orders' ||
      (pathname.startsWith('/orders/') && pathname !== '/orders/new')
    )
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

function navLinkClass(active: boolean) {
  return cn(
    'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-control px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    active
      ? 'bg-primary/10 text-primary'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )
}

interface AppNavigationProps {
  mobile?: boolean
}

export function AppNavigation({ mobile = false }: AppNavigationProps) {
  const { pathname } = useLocation()
  const catalogActive =
    isPathActive(pathname, '/products') || isPathActive(pathname, '/categories')

  if (mobile) {
    const mobileLinks = [...primaryLinks, ...catalogLinks, debtLink]
    return (
      <nav
        aria-label="Navigasi utama"
        className="flex items-center gap-1 overflow-x-auto py-2"
      >
        {mobileLinks.map((item) => {
          const Icon = item.icon
          const active = isPathActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              to={item.href}
              aria-current={active ? 'page' : undefined}
              className={navLinkClass(active)}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    )
  }

  const debtActive = isPathActive(pathname, debtLink.href)
  const DebtIcon = debtLink.icon

  return (
    <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
      {primaryLinks.map((item) => {
        const Icon = item.icon
        const active = isPathActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            to={item.href}
            aria-current={active ? 'page' : undefined}
            className={navLinkClass(active)}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        )
      })}

      <DropdownMenu
        align="start"
        trigger={
          <button
            type="button"
            aria-label="Katalog produk dan kategori"
            className={navLinkClass(catalogActive)}
          >
            <LibraryBig className="h-4 w-4" aria-hidden="true" />
            Catalog
          </button>
        }
        items={catalogLinks.map((item) => ({
          key: item.href,
          label: item.label,
          icon: item.icon,
          href: item.href,
        }))}
      />

      <Link
        to={debtLink.href}
        aria-current={debtActive ? 'page' : undefined}
        className={navLinkClass(debtActive)}
      >
        <DebtIcon className="h-4 w-4" aria-hidden="true" />
        {debtLink.label}
      </Link>
    </nav>
  )
}
