import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CreditCard } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { cancelPayment, completePayment, listPayments, syncPayment } from '@/features/payments/data/payments.data'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { formatOrderReference } from '@/lib/order-status'
import type { PaymentMethod, PaymentStatus } from '@/types/order.types'

const pageSize = 8

export function PaymentsPage() {
  const { toast } = useToast()
  const [status, setStatus] = useState('all')
  const [method, setMethod] = useState('all')
  const [orderId, setOrderId] = useState('')
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  void refreshKey
  const result = useMemo(() => listPayments({ status: status === 'all' ? undefined : status as PaymentStatus, metode: method === 'all' ? undefined : method as PaymentMethod, order_id: orderId.trim() || undefined, page: 1, per_page: 100 }), [status, method, orderId])
  const pageCount = Math.max(1, Math.ceil(result.total / pageSize))
  const visible = result.list.slice((page - 1) * pageSize, page * pageSize)

  function run(id: string, action: () => { ok: boolean; message?: string }, title: string) {
    setBusyId(id)
    const result = action()
    setBusyId(null)
    if (!result.ok) toast({ title: 'Aksi gagal', description: result.message ?? 'Perubahan tidak tersimpan.', kind: 'error' })
    else {
      toast({ title, description: 'Perubahan berlaku pada data demo lokal.' })
      setRefreshKey((current) => current + 1)
      setPage(1)
    }
  }

  return <div className="grid gap-6">
    <PageHeader eyebrow="PEMBAYARAN ORDER" title="Payments" description="Riwayat pembayaran order demo. Pembayaran kasbon dikelola di modul Kasbon." action={<span className="inline-flex min-h-9 items-center rounded-control border border-border bg-card px-3 text-xs text-muted-foreground">{result.total} payment</span>} />
    <section className="overflow-hidden rounded-card border border-border bg-card">
      <div className="flex flex-wrap items-end gap-3 border-b border-border p-4 sm:px-6">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Status<select className="h-10 min-w-44 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="all">Semua status</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="cancelled">Cancelled</option><option value="expired">Expired</option><option value="failed">Failed</option></select></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Metode<select className="h-10 min-w-36 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={method} onChange={(event) => { setMethod(event.target.value); setPage(1) }}><option value="all">Semua metode</option><option value="cash">Cash</option><option value="qris">QRIS</option></select></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Order ID<input className="h-10 w-60 max-w-full rounded-control border border-border bg-card px-3 text-sm text-foreground" placeholder="ID order lengkap" value={orderId} onChange={(event) => { setOrderId(event.target.value); setPage(1) }} /></label>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-muted text-xs text-muted-foreground"><tr>{['Payment', 'Order', 'Tanggal', 'Metode', 'Jumlah', 'Status', 'Aksi'].map((label) => <th className="h-11 px-4 font-medium first:pl-6" key={label}>{label}</th>)}</tr></thead>
        <tbody>{visible.map((payment) => <tr className="border-t border-border text-[13px] hover:bg-muted/30" key={payment.id}><td className="h-20 px-4 pl-6"><Link className="font-medium text-primary hover:underline" to={`/payments/${payment.id}`}>{payment.id}</Link></td><td className="px-4"><Link className="font-medium hover:text-primary" to={`/orders/${payment.order_id}`}>{formatOrderReference(payment.order_id)}</Link><small className="mt-1 block text-xs text-muted-foreground">{payment.order_id}</small></td><td className="px-4 text-muted-foreground">{formatDateTime(payment.created_at)}</td><td className="px-4"><span className="rounded-full border border-border px-2 py-1 text-xs">{payment.metode.toUpperCase()}</span></td><td className="px-4 font-medium tabular-nums">{formatCurrency(payment.jumlah)}</td><td className="px-4"><StatusBadge status={payment.status}>{payment.status}</StatusBadge></td><td className="px-4"><div className="flex flex-wrap items-center gap-2"><Link className="text-xs font-medium text-primary hover:underline" to={`/payments/${payment.id}`}>Detail</Link>{payment.status === 'pending' && <div className="flex flex-wrap gap-1"><button disabled={busyId === payment.id} className="min-h-8 rounded-control border border-border px-2 text-[11px] disabled:opacity-50" onClick={() => payment.metode === 'cash' ? run(payment.id, () => completePayment(payment.id), 'Cash demo lunas') : run(payment.id, () => syncPayment(payment.id), 'QRIS demo disinkronkan')}>{busyId === payment.id ? 'Memproses...' : payment.metode === 'cash' ? 'Lunasi demo' : 'Sync demo'}</button><button disabled={busyId === payment.id} className="min-h-8 rounded-control border border-border px-2 text-[11px] disabled:opacity-50" onClick={() => setCancelId(payment.id)}>Batalkan</button></div>}</div></td></tr>)}</tbody>
      </table>{!visible.length && <EmptyState icon={CreditCard} title={result.total ? 'Tidak ada payment di halaman ini' : 'Payment tidak ditemukan'} description={result.total ? 'Pindah ke halaman sebelumnya.' : 'Ubah filter atau cek Order ID yang dimasukkan.'} />}</div>
      <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6"><span>{result.total} payment · halaman {page} dari {pageCount}</span><div className="flex gap-2"><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /></button><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman berikutnya" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}><ChevronRight size={16} /></button></div></div>
    </section>
    <ConfirmDialog open={!!cancelId} onOpenChange={(open) => { if (!open) setCancelId(null) }} title="Batalkan pembayaran?" description="Payment demo akan berstatus cancelled dan order terkait kembali ke draft." actions={<><button className="min-h-10 rounded-control border border-border px-4 text-sm" onClick={() => setCancelId(null)}>Kembali</button><button className="min-h-10 rounded-control bg-destructive px-4 text-sm font-medium text-white" onClick={() => { if (cancelId) run(cancelId, () => cancelPayment(cancelId), 'Payment dibatalkan'); setCancelId(null) }}>Batalkan payment</button></>} />
  </div>
}
