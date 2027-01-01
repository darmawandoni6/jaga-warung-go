import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { ArrowLeft, CreditCard, Pencil, ShoppingBag } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { cancelPayment, completePayment, getOrder, getOrderPayments, syncPayment } from '@/features/orders/data/orders.data'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, formatDateTime } from '@/lib/format'
import type { OrderStatus } from '@/types/order.types'

const labels: Record<OrderStatus, string> = { draft: 'Draft', pending_payment: 'Menunggu pembayaran', paid: 'Lunas' }

export function OrderDetailPage() {
  const { id = '' } = useParams()
  const { toast } = useToast()
  const [version, setVersion] = useState(0)
  void version
  const order = getOrder(id)
  const payments = getOrderPayments(id).list

  function action(run: () => boolean, title: string) {
    const changed = run()
    if (changed) {
      toast({ title, description: 'Perubahan hanya berlaku pada state demo lokal.' })
      setVersion((current) => current + 1)
    }
  }

  if (!order) return <section className="mx-auto max-w-xl rounded-card border border-border bg-card"><EmptyState icon={ShoppingBag} title="Order tidak ditemukan" description="Order lokal mungkin belum dibuat pada sesi ini." /><div className="pb-5 text-center"><Link className="text-sm font-medium text-primary" to="/orders">Kembali ke Orders</Link></div></section>

  return <div className="grid gap-6">
    <PageHeader eyebrow="DETAIL ORDER" title={order.id} description={`Dibuat ${formatDateTime(order.created_at)} · Diperbarui ${formatDateTime(order.updated_at)}`} action={<div className="flex flex-wrap gap-2"><Link className="inline-flex min-h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-sm" to="/orders"><ArrowLeft size={15} />Orders</Link>{order.status === 'draft' && <Link className="inline-flex min-h-10 items-center gap-2 rounded-control bg-primary px-3 text-sm font-medium text-white" to={`/orders/new?draft=${encodeURIComponent(order.id)}`}><Pencil size={15} />Edit draft di POS</Link>}</div>} />
    <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
      <section className="overflow-hidden rounded-card border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5"><div><h2 className="font-semibold">Item order</h2><p className="mt-1 text-xs text-muted-foreground">{order.customer_name || 'Pelanggan umum'}{order.customer_phone ? ` · ${order.customer_phone}` : ''}</p></div><StatusBadge status={order.status}>{labels[order.status]}</StatusBadge></div>
        {order.items.length ? <div className="divide-y divide-border">{order.items.map((item) => <div className="flex items-center justify-between gap-4 p-4 sm:px-5" key={item.id}><div><strong className="text-sm font-medium">{item.product_name}</strong><p className="mt-1 text-xs text-muted-foreground">{item.jumlah} × {formatCurrency(item.harga_satuan)}</p></div><span className="text-sm font-medium tabular-nums">{formatCurrency(item.subtotal)}</span></div>)}</div> : <EmptyState icon={ShoppingBag} title="Order tanpa item" description="Order ini tidak memiliki item." />}
        <div className="grid gap-2 border-t border-border bg-muted/30 p-5 text-[13px]"><div className="flex justify-between text-muted-foreground"><span>Subtotal item</span><span>{formatCurrency(order.items.reduce((sum, item) => sum + item.subtotal, 0))}</span></div><div className="flex justify-between text-muted-foreground"><span>Diskon ({order.discount_type === 'percent' ? `${order.discount_value}%` : 'nominal'})</span><span>− {formatCurrency(order.discount_amount)}</span></div><div className="mt-1 flex justify-between border-t border-border pt-3 text-base font-semibold"><span>Total</span><span>{formatCurrency(order.total)}</span></div>{order.paid_at && <p className="pt-2 text-xs text-muted-foreground">Lunas {formatDateTime(order.paid_at)}</p>}</div>
      </section>
      <section className="rounded-card border border-border bg-card p-5"><div className="flex items-center gap-2"><CreditCard className="text-primary" size={18} /><h2 className="font-semibold">Riwayat pembayaran</h2></div>
        {payments.length ? <div className="mt-4 grid gap-3">{payments.map((payment) => <article className="rounded-control border border-border p-4" key={payment.id}><div className="flex items-start justify-between gap-2"><div><strong className="text-sm font-medium">{payment.id}</strong><p className="mt-1 text-xs text-muted-foreground">{payment.metode.toUpperCase()} · {formatDateTime(payment.created_at)}</p></div><StatusBadge status={payment.status}>{payment.status}</StatusBadge></div><p className="mt-3 text-sm font-semibold">{formatCurrency(payment.jumlah)}</p>{payment.reason && <p className="mt-1 text-xs text-muted-foreground">Alasan: {payment.reason}</p>}{payment.qr_string && <code className="mt-3 block break-all rounded bg-muted p-2 text-[11px]">{payment.qr_string}</code>}{payment.status === 'pending' && <div className="mt-3 flex flex-wrap gap-2"><button className="min-h-9 rounded-control border border-border px-3 text-xs" onClick={() => action(() => cancelPayment(payment.id).ok, 'Pembayaran dibatalkan')}>Batalkan</button>{payment.metode === 'cash' ? <button className="min-h-9 rounded-control bg-primary px-3 text-xs font-medium text-white" onClick={() => action(() => completePayment(payment.id).ok, 'Pembayaran demo lunas')}>Tandai lunas demo</button> : <button className="min-h-9 rounded-control bg-primary px-3 text-xs font-medium text-white" onClick={() => action(() => syncPayment(payment.id).ok, 'QRIS demo disinkronkan')}>Simulasikan sync QRIS</button>}</div>}</article>)}</div> : <div className="mt-4"><EmptyState icon={CreditCard} title="Belum ada pembayaran" description={order.status === 'draft' ? 'Buka draft di POS untuk melanjutkan checkout.' : 'Riwayat pembayaran belum tersedia.'} /></div>}
        {order.status === 'draft' && <Link className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-control bg-primary px-4 text-sm font-medium text-white" to={`/orders/new?draft=${encodeURIComponent(order.id)}`}>Lanjutkan checkout</Link>}
      </section>
    </div>
  </div>
}
