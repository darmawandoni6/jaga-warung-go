import { useMemo, useState } from 'react'
import { Banknote, ChartNoAxesCombined, PackageCheck, ShoppingBasket } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { formatCurrency, formatNumber } from '@/lib/format'
import { dashboardMock, recentOrdersMock } from '@/features/dashboard/data/dashboard.mock'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { BestSellers, DebtSummary, LowStock, RecentOrders, SalesAnalytics } from '@/features/dashboard/components/dashboard-sections'

export function DashboardPage() {
  const [from, setFrom] = useState(dashboardMock.period.from)
  const [to, setTo] = useState(dashboardMock.period.to)
  const [visible, setVisible] = useState(true)
  const displayedChart = useMemo(() => dashboardMock.sales_chart.filter(({ date }) => date >= from && date <= to), [from, to])
  const { summary } = dashboardMock

  return <div className="grid gap-6"><PageHeader from={from} to={to} onFromChange={setFrom} onToChange={setTo} /><div className="-mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground"><span>Performa periode</span><span className="font-medium tabular-nums text-foreground">{from} — {to}</span><button className="rounded-control px-2 py-1 font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" onClick={() => setVisible(!visible)} aria-pressed={visible}>{visible ? 'Sembunyikan nilai' : 'Tampilkan nilai'}</button></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard title="Total Penjualan" value={visible ? formatCurrency(summary.total_sales) : '••••••••'} caption="Penjualan dari pesanan lunas" icon={Banknote} tone="blue" /><StatCard title="Total Transaksi" value={visible ? formatNumber(summary.total_transactions) : '•••'} caption="Pesanan berstatus lunas" icon={ShoppingBasket} tone="blue" /><StatCard title="Produk Terjual" value={visible ? formatNumber(summary.total_products_sold) : '•••'} caption="Jumlah item pada pesanan lunas" icon={PackageCheck} tone="amber" /><StatCard title="Laba Bersih" value={visible ? formatCurrency(summary.net_profit) : '••••••••'} caption="Setelah harga modal produk" icon={ChartNoAxesCombined} tone="green" /></div><div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]"><div className="grid min-w-0 gap-6"><SalesAnalytics data={displayedChart} from={from} to={to} /><RecentOrders orders={recentOrdersMock} /></div><div className="grid min-w-0 gap-6"><BestSellers products={dashboardMock.best_sellers} /><LowStock products={dashboardMock.low_stock_products} /><DebtSummary total={summary.outstanding_debt_total} count={summary.outstanding_debt_count} /></div></div></div>
}
