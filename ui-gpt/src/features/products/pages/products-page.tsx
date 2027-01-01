import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Ellipsis, Package, Pencil, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { formatCurrency, formatNumber } from '@/lib/format'
import { useToast } from '@/hooks/use-toast'
import { EmptyState } from '@/components/shared/empty-state'
import { StatusBadge } from '@/components/shared/status-badge'
import { listCatalogCategories, listCatalogProducts, getCatalogProductById, getCatalogSummary, createCatalogProduct, updateCatalogProduct, deactivateCatalogProduct, deleteCatalogProductPermanent } from '@/features/products/data/catalog.data'
import { PageHeader } from '@/components/shared/page-header'
import { ProductFormDialog } from '@/features/products/components/product-form-dialog'
import { ProductDeleteDialog } from '@/features/products/components/product-delete-dialog'
import type { ProductInput, ProductRecord, ProductSortBy, SortDirection } from '@/types/catalog.types'

const pageSize = 8

function ProductImage({ url, name }: { url: string; name: string }) {
  const [failed, setFailed] = useState(false)
  return url && !failed ? <img className="size-full object-cover" src={url} alt={`${name}`} onError={() => setFailed(true)} /> : <Package size={18} aria-hidden="true" />
}

export function ProductsPage() {
  const { toast } = useToast()
  const location = useLocation()
  const highlightId = (location.state as { highlightProductId?: string } | null)?.highlightProductId ?? null
  const highlightProduct = highlightId ? getCatalogProductById(highlightId) : null
  const [showHighlight, setShowHighlight] = useState(!!highlightProduct)
  const [version, setVersion] = useState(0)
  const [search, setSearch] = useState(() => highlightProduct?.barcode ?? '')
  const [categoryId, setCategoryId] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [lowStock, setLowStock] = useState(false)
  const [sortBy, setSortBy] = useState<ProductSortBy>('created_at')
  const [sortDir, setSortDir] = useState<SortDirection>('desc')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ProductRecord | null>(null)
  const [deleting, setDeleting] = useState<ProductRecord | null>(null)
  void version
  const categories = listCatalogCategories().list
  const summary = getCatalogSummary()
  const result = listCatalogProducts({ search, category_id: categoryId || undefined, aktif: activeFilter === 'all' ? undefined : activeFilter === 'active', low_stock: lowStock || undefined, page, per_page: pageSize, sort_by: sortBy, sort_dir: sortDir })
  const pageCount = Math.max(1, result.total_page)
  const rangeStart = result.total ? (result.page - 1) * pageSize + 1 : 0
  const rangeEnd = Math.min(result.page * pageSize, result.total)
  const summaryCards = [
    { label: 'Total produk', value: summary.total_products, helper: 'Semua produk katalog', tone: 'blue' },
    { label: 'Produk aktif', value: summary.active_products, helper: 'Dapat digunakan di POS', tone: 'green' },
    { label: 'Stok menipis', value: summary.low_stock, helper: 'Di bawah batas minimum', tone: 'amber' },
    { label: 'Stok habis', value: summary.out_of_stock, helper: 'Perlu pengisian stok', tone: 'red' },
  ]

  function refresh() { setVersion((current) => current + 1) }
  function startCreate() { setEditing(null); setFormOpen(true) }
  function startEdit(product: ProductRecord) { setEditing(product); setFormOpen(true) }
  function save(input: ProductInput) {
    const result = editing ? updateCatalogProduct(editing.id, input) : createCatalogProduct(input)
    if (!result.ok) { return result }
    setFormOpen(false)
    refresh()
    toast({ title: editing ? 'Produk diperbarui' : 'Produk ditambahkan', description: `${input.name} tersimpan pada data demo.` })
    return result
  }
  function deactivate() {
    if (!deleting) return
    const name = deleting.name
    const result = deactivateCatalogProduct(deleting.id)
    if (!result.ok) { toast({ title: 'Produk gagal dinonaktifkan', description: result.message, kind: 'error' }); return }
    setDeleting(null); refresh(); toast({ title: 'Produk dinonaktifkan', description: `${name} tidak lagi aktif pada data demo.` })
  }
  function remove() {
    if (!deleting) return
    const name = deleting.name
    const result = deleteCatalogProductPermanent(deleting.id)
    if (!result.ok) { toast({ title: 'Produk gagal dihapus', description: result.message, kind: 'error' }); return }
    setDeleting(null); refresh(); toast({ title: 'Produk dihapus', description: `${name} dihapus dari data demo.` })
  }
  function changeSort(value: ProductSortBy) {
    if (sortBy === value) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortBy(value); setSortDir(value === 'name' ? 'asc' : 'desc') }
    setPage(1)
  }
  const sortIcon = (value: ProductSortBy) => sortBy !== value ? <ChevronDown size={12} className="text-muted-foreground" /> : sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />

  return <div className="grid gap-6">
    <PageHeader eyebrow="MANAJEMEN KATALOG" title="Produk" description="Kelola katalog dan pantau ketersediaan produk tokomu." action={<button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" onClick={startCreate}><Plus size={16} /> Tambah produk</button>} />
    {showHighlight && highlightProduct && <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-foreground"><span>Produk dari notifikasi: <strong>{highlightProduct.name}</strong></span><button className="text-xs font-medium text-primary hover:underline" onClick={() => { setShowHighlight(false); setSearch('') }}>Hapus penanda</button></div>}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{summaryCards.map((card) => { const tone = card.tone === 'green' ? 'bg-success/10 text-success' : card.tone === 'amber' ? 'bg-warning/10 text-warning' : card.tone === 'red' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'; return <article className="flex min-h-[104px] items-center gap-4 rounded-card border border-border bg-card p-5" key={card.label}><span className={`grid size-10 shrink-0 place-items-center rounded-control ${tone}`}><Package size={17} /></span><div className="grid min-w-0"><span className="text-sm font-medium text-muted-foreground">{card.label}</span><strong className="text-2xl font-semibold leading-tight tabular-nums">{formatNumber(card.value)}</strong><small className="text-xs text-muted-foreground">{card.helper}</small></div></article> })}</div>
    <section className="min-w-0 overflow-hidden rounded-card border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
        <label className="flex h-10 w-full min-w-48 max-w-[320px] items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"><Search size={16} /><input className="min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" aria-label="Cari produk" placeholder="Cari nama atau barcode..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} /></label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground"><SlidersHorizontal size={14} /><select className="max-w-36 appearance-none border-0 bg-transparent text-sm text-foreground outline-none" aria-label="Filter kategori" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1) }}><option value="">Semua kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><ChevronDown size={13} /></label>
          <label className="flex h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground"><select className="appearance-none border-0 bg-transparent text-sm text-foreground outline-none" aria-label="Filter status produk" value={activeFilter} onChange={(event) => { setActiveFilter(event.target.value); setPage(1) }}><option value="all">Semua status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select><ChevronDown size={13} /></label>
          <label className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-control border px-3 text-sm ${lowStock ? 'border-warning/40 bg-warning/10 text-warning' : 'border-border bg-card text-foreground'}`}><input className="accent-primary" type="checkbox" checked={lowStock} onChange={(event) => { setLowStock(event.target.checked); setPage(1) }} /><span>Stok menipis</span></label>
        </div>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1050px] border-collapse text-left">
       <thead className="bg-muted text-[13px] font-medium text-muted-foreground"><tr>{[['Produk', 'name'], ['Barcode', null], ['Kategori', null], ['Harga modal', null], ['Harga jual', 'harga_jual'], ['Stok', 'stok'], ['Dibuat', 'created_at'], ['Status', null], ['', null]].map(([label, sort]) => <th className="h-11 border-b border-border px-3 first:pl-6" key={label || 'actions'}>{sort ? <button className="inline-flex items-center gap-1 rounded font-medium hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary" onClick={() => changeSort(sort as ProductSortBy)}>{label} {sortIcon(sort as ProductSortBy)}</button> : label}</th>)}</tr></thead>
        <tbody>{result.list.map((product) => { const stockTone = product.stok === 0 ? 'out' : product.stok <= product.stok_minimum ? 'low' : 'normal'; return <tr className={`border-b border-border last:border-0 hover:bg-muted/40 ${showHighlight && highlightId === product.id ? 'bg-warning/10' : ''}`} key={product.id}>
           <td className="h-[72px] px-3 first:pl-6"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-control bg-muted text-muted-foreground"><ProductImage url={product.image_url} name={product.name} /></span><strong className="max-w-[200px] truncate text-sm font-medium">{product.name}</strong></div></td>
          <td className="px-3 text-[13px] text-muted-foreground">{product.barcode}</td><td className="px-3"><span className="rounded-full border border-border bg-muted px-2 py-1 text-xs text-muted-foreground">{product.category?.name ?? 'Tanpa kategori'}</span></td><td className="px-3 text-[13px] tabular-nums">{formatCurrency(product.harga_modal)}</td><td className="px-3 text-[13px] font-medium tabular-nums">{formatCurrency(product.harga_jual)}</td>
          <td className="px-3"><div className="flex items-baseline gap-1"><strong className={`text-sm font-medium tabular-nums ${stockTone === 'out' ? 'text-destructive' : stockTone === 'low' ? 'text-warning' : 'text-foreground'}`}>{formatNumber(product.stok)}</strong><span className="text-xs text-muted-foreground">{product.satuan}</span></div></td>
           <td className="px-3"><time className="text-[13px] text-muted-foreground">{product.created_at ? new Date(product.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</time></td><td className="px-3"><div className="grid justify-items-start gap-1"><StatusBadge status={product.aktif ? 'active' : 'inactive'}>{product.aktif ? 'Aktif' : 'Nonaktif'}</StatusBadge>{product.aktif && stockTone !== 'normal' && <span className={`inline-flex min-h-6 items-center gap-1 rounded-full px-2 text-xs ${stockTone === 'out' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'}`}>{stockTone === 'out' ? 'Stok habis' : 'Stok menipis'}</span>}</div></td>
          <td className="px-3"><div className="flex items-center justify-end gap-1"><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Edit ${product.name}`} title="Edit produk" onClick={() => startEdit(product)}><Pencil size={16} /></button><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-destructive" aria-label={`Hapus ${product.name}`} title="Hapus produk" onClick={() => setDeleting(product)}><Ellipsis size={17} /></button></div></td>
        </tr> })}{result.list.length === 0 && <tr><td colSpan={9}><EmptyState icon={Package} title={search || categoryId || activeFilter !== 'all' || lowStock ? 'Produk tidak ditemukan' : 'Belum ada produk'} description={search || categoryId || activeFilter !== 'all' || lowStock ? 'Ubah kata kunci atau filter yang dipilih.' : 'Tambahkan produk untuk mulai mengelola katalog.'} />{(search || categoryId || activeFilter !== 'all' || lowStock) && <div className="pb-5 text-center"><button className="text-[13px] font-medium text-primary hover:underline" onClick={() => { setSearch(''); setCategoryId(''); setActiveFilter('all'); setLowStock(false); setPage(1) }}>Reset filter</button></div>}</td></tr>}</tbody>
      </table></div>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-[13px] text-muted-foreground sm:px-6"><span>Menampilkan <strong className="font-medium tabular-nums text-foreground">{rangeStart}–{rangeEnd}</strong> dari <strong className="font-medium tabular-nums text-foreground">{result.total}</strong> produk</span><div className="flex items-center gap-3"><button className="grid size-8 place-items-center rounded-control border border-border text-foreground disabled:cursor-not-allowed disabled:opacity-40" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}><ChevronLeft size={16} /></button><span>Halaman <strong className="font-medium text-foreground">{page}</strong> dari <strong className="font-medium text-foreground">{pageCount}</strong></span><button className="grid size-8 place-items-center rounded-control border border-border text-foreground disabled:cursor-not-allowed disabled:opacity-40" aria-label="Halaman berikutnya" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}><ChevronRight size={16} /></button></div></div>
    </section>
    {formOpen && <ProductFormDialog open product={editing} categories={categories} onClose={() => setFormOpen(false)} onSave={save} />}<ProductDeleteDialog product={deleting} onClose={() => setDeleting(null)} onDeactivate={deactivate} onDelete={remove} />
  </div>
}
