import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Package, Search } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { getInventorySummary, listCatalogCategories, listInventoryProducts } from '@/features/inventory/data/inventory.data'
import { formatNumber } from '@/lib/format'
import { getStockStatus } from '@/lib/stock'
import type { InventoryStockStatus } from '@/types/inventory.types'

const pageSize = 8
const stockLabels: Record<InventoryStockStatus, string> = { in_stock: 'Tersedia', low_stock: 'Menipis', out_of_stock: 'Habis' }

export function InventoryPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const categories = listCatalogCategories().list
  const summary = getInventorySummary()
  const result = listInventoryProducts({ search, category_id: categoryId || undefined, status: status === 'all' ? undefined : status as InventoryStockStatus, page, per_page: pageSize })
  const cards = [
    ['Total produk', summary.total_products, 'bg-primary/10 text-primary'],
    ['Total stok item', summary.total_stock_items, 'bg-success/10 text-success'],
    ['Stok menipis', summary.low_stock, 'bg-warning/10 text-warning'],
    ['Stok habis', summary.out_of_stock, 'bg-destructive/10 text-destructive'],
  ] as const

  return <div className="grid gap-6">
    <PageHeader eyebrow="OPERASIONAL TOKO" title="Inventory" description="Pantau stok produk dan catat penyesuaian pada data demo lokal." action={<Link className="inline-flex min-h-10 items-center rounded-control bg-primary px-4 text-sm font-medium text-white" to="/inventory/adjustments">Buat adjustment</Link>} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, tone]) => <article key={label} className="grid gap-1 rounded-card border border-border bg-card p-5"><span className={`mb-2 grid size-9 place-items-center rounded-control ${tone}`}><Package size={17} /></span><span className="text-sm text-muted-foreground">{label}</span><strong className="text-2xl tabular-nums">{formatNumber(value)}</strong></article>)}</div>
    <section className="overflow-hidden rounded-card border border-border bg-card"><div className="flex flex-wrap gap-3 border-b border-border p-4 sm:px-6"><label className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-control border border-border px-3 text-muted-foreground"><Search size={16} /><input className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none" aria-label="Cari produk" placeholder="Cari produk atau barcode" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} /></label><select className="h-10 rounded-control border border-border bg-card px-3 text-sm" aria-label="Filter kategori" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1) }}><option value="">Semua kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><select className="h-10 rounded-control border border-border bg-card px-3 text-sm" aria-label="Filter status stok" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="all">Semua status stok</option><option value="in_stock">Tersedia</option><option value="low_stock">Menipis</option><option value="out_of_stock">Habis</option></select></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left"><thead className="bg-muted text-xs text-muted-foreground"><tr>{['Produk', 'Barcode', 'Kategori', 'Stok', 'Minimum', 'Satuan', 'Status', 'Aksi'].map((label) => <th key={label} className="h-11 px-4 font-medium first:pl-6">{label}</th>)}</tr></thead><tbody>{result.list.map((product) => { const stock = getStockStatus(product.stok, product.stok_minimum); const badge = stock === 'out_of_stock' ? 'failed' : stock === 'low_stock' ? 'pending' : 'paid'; return <tr key={product.id} className="border-t border-border text-[13px]"><td className="h-16 px-4 pl-6"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center overflow-hidden rounded-control bg-muted">{product.image_url ? <img className="size-full object-cover" src={product.image_url} alt="" /> : <Package size={16} />}</span><strong>{product.name}</strong></div></td><td className="px-4 text-muted-foreground">{product.barcode || '—'}</td><td className="px-4">{product.category?.name ?? 'Tanpa kategori'}</td><td className="px-4 font-semibold tabular-nums">{formatNumber(product.stok)}</td><td className="px-4 tabular-nums">{formatNumber(product.stok_minimum)}</td><td className="px-4">{product.satuan}</td><td className="px-4"><StatusBadge status={badge}>{stockLabels[stock]}</StatusBadge></td><td className="px-4"><div className="flex gap-3"><Link className="font-medium text-primary hover:underline" to={`/inventory/adjustments?product_id=${encodeURIComponent(product.id)}`}>Adjust</Link><Link className="font-medium text-primary hover:underline" to={`/inventory/adjustments?product_id=${encodeURIComponent(product.id)}#history`}>Riwayat</Link></div></td></tr>})}</tbody></table>{!result.list.length && <EmptyState icon={Package} title="Produk tidak ditemukan" description="Ubah pencarian atau filter stok." />}</div>
      <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6"><span>{result.total} produk</span><div className="flex items-center gap-2"><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /></button><span>{page} / {Math.max(1, result.total_page)}</span><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman berikutnya" disabled={page >= result.total_page} onClick={() => setPage((current) => current + 1)}><ChevronRight size={16} /></button></div></div>
    </section>
  </div>
}
