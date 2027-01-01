import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Minus, Plus, Search, ShoppingCart, Trash2, X } from 'lucide-react'
import { listCatalogCategories, listCatalogProducts } from '@/features/products/data/catalog.data'
import { cancelPayment, completePayment, createOrder, createPayment, getOrder, syncPayment, updateOrder } from '@/features/orders/data/orders.data'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, formatNumber, formatDateTime } from '@/lib/format'
import { StatusBadge } from '@/components/shared/status-badge'
import type { DiscountType, OrderInput, OrderRecord, PaymentMethod, PaymentRecord } from '@/types/order.types'
import type { ProductRecord } from '@/types/catalog.types'

interface CartItem { product: ProductRecord; quantity: number }

export function PosPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [params] = useSearchParams()
  const draftId = params.get('draft') ?? undefined
  const existingOrder = draftId ? getOrder(draftId) : null
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [cart, setCart] = useState<CartItem[]>(() => existingOrder?.items.flatMap((item) => { const product = listCatalogProducts({ page: 1, per_page: 100, sort_by: 'name', sort_dir: 'asc' }).list.find((p) => p.id === item.product_id); return product ? [{ product, quantity: item.jumlah }] : [] }) ?? [])
  const [discountType, setDiscountType] = useState<DiscountType>(existingOrder?.discount_type ?? 'nominal')
  const [discountValue, setDiscountValue] = useState(existingOrder?.discount_value ?? 0)
  const [customerName, setCustomerName] = useState(existingOrder?.customer_name ?? '')
  const [customerPhone, setCustomerPhone] = useState(existingOrder?.customer_phone ?? '')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [cashAmount, setCashAmount] = useState(0)
  const [payment, setPayment] = useState<PaymentRecord | null>(null)
  const [busy, setBusy] = useState(false)
  const products = listCatalogProducts({ search, category_id: categoryId || undefined, page: 1, per_page: 100, sort_by: 'name', sort_dir: 'asc' }).list
  const subtotal = cart.reduce((sum, item) => sum + item.product.harga_jual * item.quantity, 0)
  const discountAmount = discountType === 'percent' ? Math.round(subtotal * discountValue) / 100 : discountValue
  const total = subtotal - discountAmount
  const discountError = discountValue < 0 || (discountType === 'percent' && discountValue > 100) ? 'Diskon persen harus di antara 0–100.' : discountType === 'nominal' && discountAmount > subtotal ? 'Diskon tidak boleh melebihi subtotal.' : total <= 0 && subtotal > 0 ? 'Total akhir harus lebih dari nol.' : ''
  const categories = listCatalogCategories().list
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])

  function add(product: ProductRecord) {
    if (!product.aktif || product.stok <= 0) return
    setCart((items) => {
      const current = items.find((item) => item.product.id === product.id)
      if (current && current.quantity >= product.stok) { toast({ title: 'Stok maksimal tercapai', description: `${product.name}: tersedia ${formatNumber(product.stok)} ${product.satuan}.`, kind: 'error' }); return items }
      return current ? items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { product, quantity: 1 }]
    })
  }
  function setQuantity(id: string, quantity: number) {
    const item = cart.find((entry) => entry.product.id === id)
    if (!item) return
    if (quantity <= 0) setCart((items) => items.filter((entry) => entry.product.id !== id))
    else if (quantity <= item.product.stok) setCart((items) => items.map((entry) => entry.product.id === id ? { ...entry, quantity } : entry))
  }
  function makeInput(): OrderInput { return { customer_name: customerName.trim() || null, customer_phone: customerPhone.trim() || null, discount_type: discountType, discount_value: discountValue, items: cart.map(({ product, quantity }) => ({ product_id: product.id, jumlah: quantity })) } }
  function startCheckout() {
    if (!cart.length || discountError) return
    setCheckoutOpen(true)
  }
  function submitCheckout() {
    setBusy(true)
    const saved = draftId ? updateOrder(draftId, makeInput()) : createOrder(makeInput())
    if (!saved.ok) { setBusy(false); toast({ title: 'Order belum tersimpan', description: saved.message, kind: 'error' }); return }
    const created = createPayment(saved.order.id, { metode: method })
    setBusy(false)
    if (!created.ok) { toast({ title: 'Pembayaran belum dibuat', description: created.message, kind: 'error' }); return }
    setPayment(created.payment)
    toast({ title: 'Order dibuat', description: 'Pembayaran demo lokal dibuat; transaksi nyata tidak diproses.' })
  }
  function finishCash() {
    if (!payment) return
    const result = completePayment(payment.id)
    if (!result.ok) return
    toast({ title: 'Pembayaran demo selesai', description: 'Order lokal ditandai lunas; uang tidak diproses.' })
    setCheckoutOpen(false); navigate(`/orders/${payment.order_id}`)
  }
  function cancelCurrent() {
    if (!payment) return
    const result = cancelPayment(payment.id)
    if (!result.ok) return
    setCheckoutOpen(false); setPayment(null); toast({ title: 'Pembayaran dibatalkan', description: 'Order kembali ke status draft.' })
  }
  function syncCurrent() {
    if (!payment) return
    const synced = syncPayment(payment.id)
    if (!synced.ok) return
    setPayment(synced.payment)
    toast({ title: 'Simulasi QRIS lunas', description: 'Status lokal berubah; tidak ada gateway yang dihubungi.' })
  }

  return <div className="flex min-h-[calc(100vh-72px)] flex-col lg:flex-row"><section className="min-w-0 flex-1 p-4 sm:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-medium tracking-wide text-muted-foreground">CHECKOUT WORKSPACE</p><h1 className="mt-1 text-2xl font-semibold">POS / Kasir</h1><p className="mt-1 text-[13px] text-muted-foreground">Cari produk, susun keranjang, lalu buat order demo lokal.</p></div><button className="inline-flex min-h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-sm font-medium lg:hidden" onClick={() => document.getElementById('pos-cart')?.scrollIntoView({ behavior: 'smooth' })}><ShoppingCart size={16} />Keranjang ({cartCount})</button></div>
    <div className="mb-4 flex flex-col gap-3 sm:flex-row"><label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground focus-within:border-primary"><Search size={17} /><input aria-label="Cari produk" className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none" placeholder="Cari nama atau barcode..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><select aria-label="Filter kategori" className="h-11 rounded-control border border-border bg-card px-3 text-sm" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}><option value="">Semua kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
    {products.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{products.map((product) => { const unavailable = !product.aktif || product.stok === 0; const low = product.stok > 0 && product.stok <= product.stok_minimum; return <button key={product.id} disabled={unavailable} onClick={() => add(product)} className="group overflow-hidden rounded-card border border-border bg-card text-left transition hover:border-primary/40 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"><div className="relative grid aspect-[4/3] place-items-center bg-muted text-muted-foreground">{product.image_url ? <img className="size-full object-cover" src={product.image_url} alt={product.name} onError={(event) => { event.currentTarget.hidden = true }} /> : <ShoppingCart size={26} />}{unavailable && <span className="absolute inset-x-2 bottom-2 rounded bg-foreground/80 px-2 py-1 text-center text-xs font-medium text-white">{product.aktif ? 'Stok habis' : 'Nonaktif'}</span>}{low && <span className="absolute left-2 top-2 rounded-full bg-warning/10 px-2 py-1 text-[10px] font-semibold text-warning">Stok menipis</span>}</div><div className="grid gap-1 p-3"><strong className="line-clamp-2 min-h-10 text-[13px] font-medium">{product.name}</strong><span className="text-sm font-semibold text-primary">{formatCurrency(product.harga_jual)}</span><span className="text-xs text-muted-foreground">Stok {formatNumber(product.stok)} {product.satuan}</span></div></button> })}</div> : <div className="rounded-card border border-border bg-card"><div className="py-14 text-center text-sm text-muted-foreground">Produk tidak ditemukan. Ubah pencarian atau kategori.</div></div>}</section>
    <aside id="pos-cart" className="w-full shrink-0 border-t border-border bg-card p-4 sm:p-6 lg:w-[380px] lg:border-l lg:border-t-0 xl:w-[420px]"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Keranjang</h2><p className="text-xs text-muted-foreground">{cartCount} item dipilih</p></div><ShoppingCart className="text-primary" size={20} /></div><div className="mt-4 grid max-h-[38vh] gap-3 overflow-y-auto lg:max-h-[calc(100vh-430px)]">{cart.length ? cart.map(({ product, quantity }) => <article className="rounded-control border border-border p-3" key={product.id}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><strong className="line-clamp-2 text-[13px] font-medium">{product.name}</strong><p className="mt-1 text-xs text-muted-foreground">{formatCurrency(product.harga_jual)} / {product.satuan}</p></div><button aria-label={`Hapus ${product.name}`} className="grid size-8 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => setQuantity(product.id, 0)}><Trash2 size={15} /></button></div><div className="mt-3 flex items-center justify-between"><div className="flex items-center gap-2"><button aria-label={`Kurangi ${product.name}`} className="grid size-8 place-items-center rounded-control border border-border" onClick={() => setQuantity(product.id, quantity - 1)}><Minus size={14} /></button><span className="w-6 text-center text-sm tabular-nums">{quantity}</span><button aria-label={`Tambah ${product.name}`} className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" disabled={quantity >= product.stok} onClick={() => setQuantity(product.id, quantity + 1)}><Plus size={14} /></button></div><strong className="text-sm tabular-nums">{formatCurrency(product.harga_jual * quantity)}</strong></div></article>) : <div className="grid min-h-32 place-items-center rounded-control border border-dashed border-border text-center text-[13px] text-muted-foreground"><span>Keranjang kosong<br />Pilih produk untuk mulai.</span></div>}</div>
    <div className="mt-4 grid gap-3 border-t border-border pt-4"><div className="grid grid-cols-2 gap-2"><label className="grid gap-1 text-xs font-medium text-muted-foreground">Tipe diskon<select className="h-10 rounded-control border border-border bg-background px-2 text-sm text-foreground" value={discountType} onChange={(event) => setDiscountType(event.target.value as DiscountType)}><option value="nominal">Nominal</option><option value="percent">Persen</option></select></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Nilai diskon<input className="h-10 rounded-control border border-border bg-background px-3 text-sm text-foreground" type="number" min="0" step="any" value={discountValue} onChange={(event) => setDiscountValue(Number(event.target.value))} /></label></div>{discountError && <p className="text-xs text-destructive" role="alert">{discountError}</p>}<div className="flex justify-between text-[13px] text-muted-foreground"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div><div className="flex justify-between text-[13px] text-muted-foreground"><span>Diskon</span><span>− {formatCurrency(discountAmount)}</span></div><div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><span>Total</span><span>{formatCurrency(total)}</span></div><button disabled={!cart.length || !!discountError} className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50" onClick={startCheckout}>Lanjut ke checkout</button></div></aside>
    {checkoutOpen && <CheckoutDialog order={existingOrder} total={total} customerName={customerName} customerPhone={customerPhone} setCustomerName={setCustomerName} setCustomerPhone={setCustomerPhone} method={method} setMethod={setMethod} cashAmount={cashAmount} setCashAmount={setCashAmount} payment={payment} busy={busy} onClose={() => { setCheckoutOpen(false); setPayment(null) }} onSubmit={submitCheckout} onCashComplete={finishCash} onCancel={cancelCurrent} onSync={syncCurrent} />}
  </div>
}

function CheckoutDialog({ order, total, customerName, customerPhone, setCustomerName, setCustomerPhone, method, setMethod, cashAmount, setCashAmount, payment, busy, onClose, onSubmit, onCashComplete, onCancel, onSync }: { order: OrderRecord | null; total: number; customerName: string; customerPhone: string; setCustomerName: (value: string) => void; setCustomerPhone: (value: string) => void; method: PaymentMethod; setMethod: (value: PaymentMethod) => void; cashAmount: number; setCashAmount: (value: number) => void; payment: PaymentRecord | null; busy: boolean; onClose: () => void; onSubmit: () => void; onCashComplete: () => void; onCancel: () => void; onSync: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-card border border-border bg-card p-5 shadow-xl sm:p-6"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold" id="checkout-title">Checkout order</h2><p className="mt-1 text-[13px] text-muted-foreground">Pembayaran demo lokal; tidak menghubungi gateway.</p></div><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-muted" aria-label="Tutup" onClick={onClose}><X size={18} /></button></div>{payment ? <div className="mt-5 grid gap-4"><div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{payment.id} · {payment.metode.toUpperCase()}</span><StatusBadge status={payment.status}>{payment.status}</StatusBadge></div><div className="rounded-control bg-muted p-4"><p className="text-xs text-muted-foreground">Total pembayaran</p><strong className="mt-1 block text-2xl">{formatCurrency(payment.jumlah)}</strong></div>{payment.metode === 'cash' ? <p className="text-[13px] text-muted-foreground">Tunai diterima hanya ditampilkan. Status lunas adalah simulasi lokal.</p> : <div className="grid gap-2 rounded-control border border-border p-4"><strong className="text-sm">QRIS demo</strong><code className="break-all rounded bg-muted p-2 text-xs">{payment.qr_string}</code><span className="text-xs text-muted-foreground">Kedaluwarsa: {payment.expires_at ? formatDateTime(payment.expires_at) : '—'}</span></div>}<div className="flex flex-wrap justify-end gap-2">{payment.status === 'pending' && <><button className="min-h-10 rounded-control border border-border px-3 text-sm" onClick={onCancel}>Batalkan pembayaran</button>{payment.metode === 'cash' ? <button className="min-h-10 rounded-control bg-primary px-3 text-sm font-medium text-white" onClick={onCashComplete}>Tandai lunas demo</button> : <button className="min-h-10 rounded-control bg-primary px-3 text-sm font-medium text-white" onClick={onSync}>Simulasikan sync QRIS</button>}</>}{payment.status === 'paid' && <Link className="min-h-10 rounded-control bg-primary px-4 py-2 text-sm font-medium text-white" to={`/orders/${payment.order_id}`}>Lihat order</Link>}</div><small className="text-right text-xs text-muted-foreground">Order {order?.id ?? payment.order_id}</small></div> : <div className="mt-5 grid gap-4"><div className="grid grid-cols-2 gap-3"><label className="grid gap-1 text-xs font-medium text-muted-foreground">Nama pelanggan<input className="h-10 rounded-control border border-border bg-background px-3 text-sm text-foreground" maxLength={200} value={customerName} onChange={(event) => setCustomerName(event.target.value)} /></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Telepon<input className="h-10 rounded-control border border-border bg-background px-3 text-sm text-foreground" maxLength={20} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} /></label></div><div className="flex justify-between border-y border-border py-3 text-sm"><span>Total order</span><strong>{formatCurrency(total)}</strong></div><fieldset className="grid grid-cols-2 gap-2"><legend className="mb-2 text-xs font-medium text-muted-foreground">Metode pembayaran</legend>{(['cash', 'qris'] as const).map((value) => <label key={value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-control border px-3 text-sm ${method === value ? 'border-primary bg-primary/5 text-primary' : 'border-border'}`}><input type="radio" name="payment-method" checked={method === value} onChange={() => setMethod(value)} />{value === 'cash' ? 'Tunai' : 'QRIS'}</label>)}</fieldset>{method === 'cash' ? <label className="grid gap-1 text-xs font-medium text-muted-foreground">Uang diterima (display saja)<input className="h-10 rounded-control border border-border bg-background px-3 text-sm text-foreground" type="number" min={total} value={cashAmount} onChange={(event) => setCashAmount(Number(event.target.value))} /><span className="font-normal">Kembalian: {formatCurrency(Math.max(0, cashAmount - total))}</span></label> : !Number.isInteger(total) && <p className="text-xs text-destructive" role="alert">QRIS memerlukan total bilangan bulat.</p>}<div className="flex justify-end gap-2"><button className="min-h-10 rounded-control border border-border px-4 text-sm" onClick={onClose}>Kembali</button><button disabled={busy || (method === 'qris' && !Number.isInteger(total))} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50" onClick={onSubmit}>{busy ? 'Memproses...' : 'Buat order & pembayaran demo'}</button></div></div>}</section></div>
}
