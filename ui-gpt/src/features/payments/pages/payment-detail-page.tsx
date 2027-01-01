import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CreditCard, ExternalLink } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { PaymentActions } from '@/features/payments/components/payment-actions'
import { cancelPayment, completePayment, getOrder, getPayment, syncPayment } from '@/features/payments/data/payments.data'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { formatOrderReference, formatPaymentReason } from '@/lib/order-status'

export function PaymentDetailPage() {
  const { id = '' } = useParams()
  const { toast } = useToast()
  const [version, setVersion] = useState(0)
  void version
  const payment = getPayment(id)
  const order = payment ? getOrder(payment.order_id) : null

  function run(action: () => { ok: boolean; message?: string }, title: string) {
    const result = action()
    if (!result.ok) toast({ title: 'Aksi gagal', description: result.message ?? 'Perubahan tidak tersimpan.', kind: 'error' })
    else {
      toast({ title, description: 'Perubahan berlaku pada data demo lokal.' })
      setVersion((current) => current + 1)
    }
  }

  if (!payment) return <section className="mx-auto max-w-xl rounded-card border border-border bg-card"><EmptyState icon={CreditCard} title="Payment tidak ditemukan" description="Payment lokal tidak tersedia pada sesi ini." /><div className="pb-5 text-center"><Link className="text-sm font-medium text-primary" to="/payments">Kembali ke Payments</Link></div></section>

  return <div className="grid gap-6"><PageHeader eyebrow="DETAIL PAYMENT" title={payment.id} description={`Dibuat ${formatDateTime(payment.created_at)} · Diperbarui ${formatDateTime(payment.updated_at)}`} action={<Link className="inline-flex min-h-10 items-center gap-2 rounded-control border border-border bg-card px-3 text-sm" to="/payments"><ArrowLeft size={15} />Payments</Link>} /><div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]"><section className="rounded-card border border-border bg-card p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-xs text-muted-foreground">PAYMENT ID</span><h2 className="mt-1 break-all text-lg font-semibold">{payment.id}</h2></div><StatusBadge status={payment.status}>{payment.status}</StatusBadge></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Info label="Metode" value={payment.metode.toUpperCase()} /><Info label="Jumlah" value={formatCurrency(payment.jumlah)} /><Info label="Status" value={payment.status} /><Info label="Alasan" value={payment.reason ? formatPaymentReason(payment.reason) : '—'} /><Info label="Gateway provider" value={payment.gateway_provider ?? '—'} /><Info label="Gateway transaction" value={payment.gateway_transaction_id ?? '—'} /><Info label="Gateway status" value={payment.gateway_status ?? '—'} /><Info label="Dibayar pada" value={payment.paid_at ? formatDateTime(payment.paid_at) : '—'} /></div>{payment.metode === 'qris' && <div className="mt-5 rounded-control border border-border p-4"><h3 className="text-sm font-semibold">Informasi QRIS demo</h3>{payment.qr_image_url && <img className="mt-3 size-40 rounded-control border border-border bg-white object-contain p-2" src={payment.qr_image_url} alt="QRIS demo" />}{payment.qr_string && <><p className="mt-3 text-xs text-muted-foreground">QR string</p><code className="mt-1 block break-all rounded bg-muted p-3 text-xs">{payment.qr_string}</code></>}<p className="mt-3 text-xs text-muted-foreground">Kedaluwarsa: {payment.expires_at ? formatDateTime(payment.expires_at) : '—'}</p><p className="mt-2 text-[11px] text-muted-foreground">QRIS ini hanya data demo. Tidak dapat dipindai untuk pembayaran.</p></div>}<div className="mt-5 border-t border-border pt-4"><h3 className="mb-3 text-sm font-semibold">Aksi payment</h3><PaymentActions payment={payment} onComplete={() => run(() => completePayment(payment.id), 'Cash demo lunas')} onSync={() => run(() => syncPayment(payment.id), 'QRIS demo disinkronkan')} onCancel={() => run(() => cancelPayment(payment.id), 'Payment dibatalkan')} /></div></section><aside className="h-fit rounded-card border border-border bg-card p-5"><div className="flex items-center gap-2"><ExternalLink className="text-primary" size={17} /><h2 className="font-semibold">Order terkait</h2></div>{order ? <><Link className="mt-4 block rounded-control border border-border p-4 hover:border-primary/40" to={`/orders/${order.id}`}><span className="text-xs text-muted-foreground">ORDER REFERENCE</span><strong className="mt-1 block text-sm text-primary">{formatOrderReference(order.id)}</strong><small className="mt-1 block break-all text-xs text-muted-foreground">{order.id}</small></Link><div className="mt-3 flex justify-between text-[13px]"><span className="text-muted-foreground">Customer</span><span className="font-medium">{order.customer_name || 'Pelanggan umum'}</span></div><div className="mt-2 flex justify-between text-[13px]"><span className="text-muted-foreground">Status order</span><StatusBadge status={order.status}>{order.status}</StatusBadge></div><div className="mt-2 flex justify-between text-[13px]"><span className="text-muted-foreground">Total order</span><span className="font-semibold">{formatCurrency(order.total)}</span></div><Link className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-control bg-primary px-4 text-sm font-medium text-white" to={`/orders/${order.id}`}>Buka detail order</Link></> : <EmptyState icon={CreditCard} title="Order tidak ditemukan" description="Relasi order lokal tidak tersedia." />}</aside></div></div>
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0 rounded-control bg-muted/50 p-3"><span className="text-xs text-muted-foreground">{label}</span><p className="mt-1 break-words text-sm font-medium">{value}</p></div>
}
