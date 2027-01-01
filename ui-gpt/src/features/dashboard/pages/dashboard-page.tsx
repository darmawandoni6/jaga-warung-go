import { useMemo, useState } from 'react'
import { Banknote, ChartNoAxesCombined, PackageCheck, ShoppingBasket } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { formatCurrency, formatNumber } from '@/lib/format'
import { dashboardMock, getDashboardSummary, recentOrdersMock } from '@/features/dashboard/data/dashboard.mock'
import { DashboardHeader } from '@/features/dashboard/components/dashboard-header'
import { BestSellers, DebtSummary, LowStock, RecentOrders, SalesAnalytics } from '@/features/dashboard/components/dashboard-sections'

export function DashboardPage() {
  const [from, setFrom] = useState(dashboardMock.period.from)
  const [to, setTo] = useState(dashboardMock.period.to)
  const [visible, setVisible] = useState(true)
  const data = useMemo(() => getDashboardSummary(from, to), [from, to])
  const { summary } = data

  return <div className="grid gap-6"><DashboardHeader from={from} to={to} onFromChange={setFrom} onToChange={setTo} visible={visible} onVisibilityChange={setVisible} /><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard title="Total Penjualan" value={visible ? formatCurrency(summary.total_sales) : '••••••••'} caption="Penjualan dari pesanan lunas" icon={Banknote} tone="blue" /><StatCard title="Total Transaksi" value={visible ? formatNumber(summary.total_transactions) : '•••'} caption="Pesanan berstatus lunas" icon={ShoppingBasket} tone="blue" /><StatCard title="Produk Terjual" value={visible ? formatNumber(summary.total_products_sold) : '•••'} caption="Jumlah item pada pesanan lunas" icon={PackageCheck} tone="amber" /><StatCard title="Laba Bersih" value={visible ? formatCurrency(summary.net_profit) : '••••••••'} caption="Setelah harga modal produk" icon={ChartNoAxesCombined} tone="green" /></div><div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]"><div className="grid min-w-0 gap-6"><SalesAnalytics data={data.sales_chart} from={from} to={to} /><RecentOrders orders={recentOrdersMock.filter((order) => order.created_at.slice(0, 10) >= from && order.created_at.slice(0, 10) <= to)} /></div><div className="grid min-w-0 gap-6"><BestSellers products={data.best_sellers} /><LowStock products={data.low_stock_products} /><DebtSummary total={summary.outstanding_debt_total} count={summary.outstanding_debt_count} /></div></div></div>
}
