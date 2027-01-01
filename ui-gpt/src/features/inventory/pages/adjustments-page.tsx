import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { createAdjustmentStock, listAdjustmentStocks, listInventoryProducts } from '@/features/inventory/data/inventory.data'
import { useToast } from '@/hooks/use-toast'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { AdjustmentType } from '@/types/inventory.types'

const pageSize = 8

export function AdjustmentsPage() {
  const { toast } = useToast()
  const [params] = useSearchParams()
  const [productId, setProductId] = useState(() => params.get('product_id') ?? '')
  const [historyProduct, setHistoryProduct] = useState(() => params.get('product_id') ?? '')
  const [jenis, setJenis] = useState<AdjustmentType>('masuk')
  const [jumlah, setJumlah] = useState('')
  const [alasan, setAlasan] = useState('')
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)
  const products = listInventoryProducts({ page: 1, per_page: 100 }).list
  const selected = products.find((product) => product.id === productId)
  const result = listAdjustmentStocks({ product_id: historyProduct || undefined, page, per_page: pageSize })
  const productMap = new Map(products.map((product) => [product.id, product.name]))
  const amount = Number(jumlah)
  const estimated = selected ? selected.stok + (jenis === 'masuk' ? amount : -amount) : 0

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = createAdjustmentStock({ product_id: productId, jenis, jumlah: amount, alasan })
    if (!result.ok) {
      toast({ title: 'Adjustment gagal', description: result.message, kind: 'error' })
      return
    }
    toast({ title: 'Adjustment dicatat', description: 'Stok dan riwayat diperbarui pada data demo lokal.' })
    setJumlah('')
    setAlasan('')
    setHistoryProduct(productId)
    setPage(1)
    setVersion((current) => current + 1)
  }
  void version

  return <div className="grid gap-6">
    <PageHeader eyebrow="INVENTORY" title="Stock Adjustments" description="Catat stok masuk atau keluar pada data demo. Tidak ada perubahan inventory produksi." action={<a className="inline-flex min-h-10 items-center rounded-control border border-border bg-card px-4 text-sm" href="/inventory">Kembali ke inventory</a>} />
    <section className="rounded-card border border-border bg-card p-5 sm:p-6"><h2 className="font-semibold">Adjustment baru</h2><form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={submit}><label className="grid gap-1 text-xs font-medium text-muted-foreground">Produk<select required className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={productId} onChange={(event) => setProductId(event.target.value)}><option value="">Pilih produk</option>{products.map((product) => <option value={product.id} key={product.id}>{product.name} · stok {product.stok}</option>)}</select></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Jenis<select className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={jenis} onChange={(event) => setJenis(event.target.value as AdjustmentType)}><option value="masuk">Stok masuk</option><option value="keluar">Stok keluar</option></select></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Jumlah<input required min="1" step="1" type="number" className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={jumlah} onChange={(event) => setJumlah(event.target.value)} /></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Alasan<input required maxLength={255} className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" placeholder="Contoh: restock supplier" value={alasan} onChange={(event) => setAlasan(event.target.value)} /></label>{selected && <div className="rounded-control bg-muted p-3 text-sm sm:col-span-2">Stok saat ini <strong>{formatNumber(selected.stok)}</strong> {selected.satuan} · estimasi setelah adjustment <strong className={estimated < 0 ? 'text-destructive' : ''}>{formatNumber(estimated)}</strong> {selected.satuan}{estimated < 0 && <p className="mt-1 text-xs text-destructive">Stok keluar melebihi stok saat ini.</p>}</div>}<div className="flex justify-end sm:col-span-2"><button disabled={!selected || !jumlah || amount <= 0 || !Number.isInteger(amount) || !alasan.trim() || estimated < 0} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50">Simpan adjustment demo</button></div></form></section>
    <section id="history" className="overflow-hidden rounded-card border border-border bg-card"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:px-6"><div><h2 className="font-semibold">Riwayat adjustment</h2><p className="mt-1 text-xs text-muted-foreground">{result.total} catatan</p></div><label className="grid gap-1 text-xs text-muted-foreground">Filter produk<select className="h-10 min-w-56 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={historyProduct} onChange={(event) => { setHistoryProduct(event.target.value); setPage(1) }}><option value="">Semua produk</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label></div><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-muted text-xs text-muted-foreground"><tr>{['Tanggal', 'Produk', 'Jenis', 'Jumlah', 'Stok awal', 'Stok akhir', 'Alasan', 'Referensi'].map((label) => <th className="h-11 px-4 font-medium first:pl-6" key={label}>{label}</th>)}</tr></thead><tbody>{result.list.map((item) => <tr className="border-t border-border text-[13px]" key={item.id}><td className="h-14 px-4 pl-6 text-muted-foreground">{formatDateTime(item.created_at)}</td><td className="px-4">{productMap.get(item.product_id) ?? item.product_id}</td><td className="px-4"><span className={item.jenis === 'masuk' ? 'text-success' : 'text-warning'}>{item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}</span></td><td className="px-4 tabular-nums">{formatNumber(item.jumlah)}</td><td className="px-4 tabular-nums">{formatNumber(item.stok_awal)}</td><td className="px-4 tabular-nums">{formatNumber(item.stok_akhir)}</td><td className="px-4">{item.alasan}</td><td className="px-4 text-xs text-muted-foreground">{item.reference_type ? `${item.reference_type} · ${item.reference_id}` : '—'}</td></tr>)}</tbody></table>{!result.list.length && <EmptyState icon={ClipboardList} title="Belum ada riwayat" description="Ubah filter produk atau simpan adjustment pertama." />}</div><div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6"><span>{result.total} adjustment</span><div className="flex items-center gap-2"><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /></button><span>{page} / {Math.max(1, result.total_page)}</span><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman berikutnya" disabled={page >= result.total_page} onClick={() => setPage((current) => current + 1)}><ChevronRight size={16} /></button></div></div></section>
  </div>
}
