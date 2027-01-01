import { ArrowRight, Box, ChevronRight, CircleAlert, PackageOpen, ReceiptText, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import type { DashboardSummary, RecentOrder } from '@/features/dashboard/types/dashboard.types'
import { SalesChart } from '@/features/dashboard/components/sales-chart'

function PanelHeading({ title, subtitle, to, action }: { title: string; subtitle: string; to?: string; action?: string }) {
  return <div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div>{to && <Link to={to} className="text-link">{action ?? 'Lihat semua'} <ArrowRight size={14} /></Link>}</div>
}

export function SalesAnalytics({ data, from, to }: { data: DashboardSummary['sales_chart']; from: string; to: string }) {
  const total = data.reduce((sum, item) => sum + item.total, 0)
  return <section className="panel sales-panel"><PanelHeading title="Analitik Penjualan" subtitle="Pergerakan penjualan harian pada periode terpilih" /><div className="analytics-summary"><div><span>Total penjualan</span><strong className="tabular">{formatCurrency(total)}</strong></div><span className="period-chip">{from} <span>—</span> {to}</span></div><SalesChart data={data} /></section>
}

export function BestSellers({ products }: { products: DashboardSummary['best_sellers'] }) {
  return <section className="panel best-sellers-panel"><PanelHeading title="Produk Terlaris" subtitle="Produk dengan penjualan terbanyak" to="/products" action="Katalog" />{products.length ? <div className="best-seller-list">{products.slice(0, 5).map((product, index) => <div className="best-seller-row" key={product.product_id}><span className={`rank rank-${index + 1}`}>{String(index + 1).padStart(2, '0')}</span><span className="product-thumb"><PackageOpen size={18} /></span><span className="best-product-name"><strong>{product.product_name}</strong><small>{product.category_name}</small></span><span className="sold-count"><strong>{formatNumber(product.quantity_sold)}</strong><small>terjual</small></span></div>)}</div> : <div className="section-empty"><PackageOpen size={20} /><span>Belum ada produk terjual.</span></div>}</section>
}

export function LowStock({ products }: { products: DashboardSummary['low_stock_products'] }) {
  return <section className="panel low-stock-panel"><PanelHeading title="Stok Menipis" subtitle="Perlu segera diperiksa" to="/inventory" action="Kelola stok" />{products.length ? <div className="compact-list">{products.slice(0, 4).map((product) => <Link className="compact-row" key={product.product_id} to="/inventory"><span className="compact-icon stock"><Box size={17} /></span><span className="compact-name"><strong>{product.name}</strong><small>Minimum {product.stok_minimum} {product.satuan}</small></span><span className="stock-level"><strong>{product.stok}</strong><small>{product.satuan}</small></span><ChevronRight size={15} className="row-chevron" /></Link>)}</div> : <div className="section-empty"><PackageOpen size={20} /><span>Semua stok dalam kondisi aman.</span></div>}</section>
}

export function DebtSummary({ total, count }: { total: number; count: number }) {
  return <Link to="/debts" className="panel debt-summary-panel"><span className="debt-icon"><Wallet size={19} /></span><div className="debt-copy"><span>Total kasbon aktif</span><strong className="tabular">{formatCurrency(total)}</strong><small>{count} pelanggan memiliki saldo kasbon</small></div><span className="debt-action">Lihat kasbon <ArrowRight size={14} /></span></Link>
}

export function RecentOrders({ orders }: { orders: RecentOrder[] }) {
  const statusLabel = { draft: 'Draft', pending_payment: 'Menunggu', paid: 'Lunas' } as const
  return <section className="panel recent-orders-panel"><PanelHeading title="Pesanan Terbaru" subtitle="Aktivitas transaksi terbaru di toko" to="/orders" action="Semua pesanan" />{orders.length ? <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>Pesanan</th><th>Pelanggan</th><th>Waktu</th><th>Total</th><th>Status</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td className="order-id"><ReceiptText size={15} /><strong>{order.id}</strong></td><td>{order.customer_name}</td><td className="order-date">{formatDateTime(order.created_at)}</td><td className="order-total tabular">{formatCurrency(order.total)}</td><td><span className={`status-pill ${order.status}`}>{order.status === 'paid' ? <span className="status-dot" /> : order.status === 'pending_payment' ? <CircleAlert size={12} /> : null}{statusLabel[order.status]}</span></td><td><Link aria-label={`Buka pesanan ${order.id}`} className="table-open" to={`/orders/${order.id}`}><ChevronRight size={16} /></Link></td></tr>)}</tbody></table></div> : <div className="section-empty"><ReceiptText size={20} /><span>Belum ada pesanan terbaru.</span></div>}</section>
}
