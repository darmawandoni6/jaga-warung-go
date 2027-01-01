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

  return <div className="dashboard-page"><PageHeader from={from} to={to} onFromChange={setFrom} onToChange={setTo} /><div className="dashboard-overview-label"><span>Performa periode</span><span className="overview-period">{from} — {to}</span><button onClick={() => setVisible(!visible)} aria-pressed={visible}>{visible ? 'Sembunyikan nilai' : 'Tampilkan nilai'}</button></div><div className="stats-grid"><StatCard title="Total Penjualan" value={visible ? formatCurrency(summary.total_sales) : '••••••••'} caption="Penjualan dari pesanan lunas" icon={Banknote} tone="blue" /><StatCard title="Total Transaksi" value={visible ? formatNumber(summary.total_transactions) : '•••'} caption="Pesanan berstatus lunas" icon={ShoppingBasket} tone="violet" /><StatCard title="Produk Terjual" value={visible ? formatNumber(summary.total_products_sold) : '•••'} caption="Jumlah item pada pesanan lunas" icon={PackageCheck} tone="amber" /><StatCard title="Laba Bersih" value={visible ? formatCurrency(summary.net_profit) : '••••••••'} caption="Setelah harga modal produk" icon={ChartNoAxesCombined} tone="green" /></div><div className="dashboard-main-grid"><div className="dashboard-left-column"><SalesAnalytics data={displayedChart} from={from} to={to} /><RecentOrders orders={recentOrdersMock} /></div><div className="dashboard-right-column"><BestSellers products={dashboardMock.best_sellers} /><LowStock products={dashboardMock.low_stock_products} /><DebtSummary total={summary.outstanding_debt_total} count={summary.outstanding_debt_count} /></div></div></div>
}
