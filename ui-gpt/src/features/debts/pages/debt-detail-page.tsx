import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CircleDollarSign } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { cancelDebtPayment, createDebtPayment, getDebt, syncDebtPayment } from '@/features/debts/data/debts.data'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import { formatDebtPaymentReference, formatDebtReference } from '@/lib/debt-status'
import type { DebtPaymentMethod } from '@/types/debt.types'

export function DebtDetailPage() {
  const { id = '' } = useParams()
  const { toast } = useToast()
  const [version, setVersion] = useState(0)
  const [dialog, setDialog] = useState(false)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<DebtPaymentMethod>('cash')
  const [busy, setBusy] = useState(false)
  const [cancelId, setCancelId] = useState<string | null>(null)
  void version
  const debt = getDebt(id)

  function refresh() { setVersion((current) => current + 1) }
  function paymentAction(run: () => { ok: boolean; message?: string }, title: string) {
    const result = run()
    if (!result.ok) toast({ title: 'Aksi gagal', description: result.message ?? 'Perubahan tidak tersimpan.', kind: 'error' })
    else { toast({ title, description: 'Perubahan berlaku pada data demo lokal.' }); refresh() }
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!debt) return
    setBusy(true)
    const result = createDebtPayment(debt.id, { amount: Number(amount), metode: method })
    setBusy(false)
    if (!result.ok) { toast({ title: 'Pembayaran gagal dibuat', description: result.message, kind: 'error' }); return }
    setDialog(false); setAmount(''); refresh()
    toast({ title: method === 'cash' ? 'Pembayaran tunai dicatat' : 'QRIS demo dibuat', description: method === 'cash' ? 'Saldo kasbon diperbarui pada data demo.' : 'QRIS tidak memproses transaksi nyata.' })
  }

  if (!debt) return <section className="mx-auto max-w-xl rounded-card border border-border bg-card"><EmptyState icon={CircleDollarSign} title="Kasbon tidak ditemukan" description="Kasbon lokal tidak tersedia pada sesi ini." /><div className="pb-5 text-center"><Link className="text-sm font-medium text-primary" to="/debts">Kembali ke kasbon</Link></div></section>

  const pending = debt.payments.find((payment) => payment.status === 'pending')
  const paidPercent = debt.amount ? Math.round(((debt.amount - debt.remaining_amount) / debt.amount) * 100) : 0
  return <div className="grid gap-6">
    <PageHeader eyebrow="DETAIL KASBON" title={debt.customer_name} description={`${formatDebtReference(debt.id)} · ${debt.customer_phone}`} action={<Link className="inline-flex min-h-10 items-center gap-2 rounded-control border border-border bg-card px-4 text-sm" to="/debts"><ArrowLeft size={15} />Kasbon</Link>} />
    <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]"><section className="rounded-card border border-border bg-card p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Ringkasan kasbon</h2><div className="flex gap-2"><StatusBadge status={debt.status === 'paid' ? 'paid' : 'active'}>{debt.status === 'paid' ? 'Lunas' : 'Aktif'}</StatusBadge>{debt.is_overdue && <span className="inline-flex min-h-6 items-center rounded-full bg-destructive/10 px-2 text-xs font-medium text-destructive">Terlambat</span>}</div></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{[['Nominal awal', formatCurrency(debt.amount)], ['Sisa tagihan', formatCurrency(debt.remaining_amount)], ['Jatuh tempo', formatDate(debt.due_date)], ['Lunas pada', debt.paid_at ? formatDateTime(debt.paid_at) : '—'], ['Telepon', debt.customer_phone], ['Alasan', debt.reason || '—']].map(([label, value]) => <div key={label} className="rounded-control bg-muted/50 p-3"><span className="text-xs text-muted-foreground">{label}</span><p className="mt-1 break-words text-sm font-medium">{value}</p></div>)}</div><div className="mt-4"><div className="flex justify-between text-xs text-muted-foreground"><span>Progress pembayaran</span><span>{paidPercent}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-success" style={{ width: `${paidPercent}%` }} /></div></div><div className="mt-5 flex flex-wrap gap-2">{debt.status === 'active' && <button disabled={!!pending} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50" onClick={() => { setAmount(String(debt.remaining_amount)); setDialog(true) }}>{pending ? 'Selesaikan pembayaran pending dulu' : 'Catat pembayaran'}</button>}</div></section>
      <section className="rounded-card border border-border bg-card p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Riwayat pembayaran</h2><span className="text-xs text-muted-foreground">{debt.payments.length} pembayaran</span></div>{debt.payments.length ? <div className="mt-4 grid gap-3">{debt.payments.map((payment) => <article key={payment.id} className="rounded-control border border-border p-4"><div className="flex items-start justify-between gap-3"><div><strong className="text-sm">{formatDebtPaymentReference(payment.id)}</strong><p className="mt-1 text-xs text-muted-foreground">{payment.metode.toUpperCase()} · {formatDateTime(payment.created_at)}</p></div><StatusBadge status={payment.status}>{payment.status}</StatusBadge></div><strong className="mt-3 block text-lg tabular-nums">{formatCurrency(payment.amount)}</strong>{payment.reason && <p className="mt-1 text-xs text-muted-foreground">{payment.reason}</p>}{payment.metode === 'qris' && <div className="mt-3 rounded-control bg-muted p-3">{payment.qr_image_url && <img className="size-32 rounded border bg-white object-contain p-1" src={payment.qr_image_url} alt="QRIS demo" />}{payment.qr_string && <code className="mt-2 block break-all text-[11px]">{payment.qr_string}</code>}<p className="mt-2 text-xs text-muted-foreground">Kedaluwarsa: {payment.expires_at ? formatDateTime(payment.expires_at) : '—'} · paid: {payment.paid_at ? formatDateTime(payment.paid_at) : '—'}</p><p className="mt-2 text-[11px] text-muted-foreground">QRIS demo. Tidak dapat dipakai untuk membayar.</p></div>}{payment.status === 'pending' && <div className="mt-3 flex flex-wrap gap-2"><button className="min-h-9 rounded-control bg-primary px-3 text-xs font-medium text-white" onClick={() => paymentAction(() => syncDebtPayment(debt.id, payment.id), 'QRIS demo disinkronkan')}>Simulasikan sync QRIS</button><button className="min-h-9 rounded-control border border-border px-3 text-xs" onClick={() => setCancelId(payment.id)}>Batalkan</button></div>}</article>)}</div> : <div className="mt-4"><EmptyState icon={CircleDollarSign} title="Belum ada pembayaran" description="Pembayaran kasbon akan muncul di sini." /></div>}</section></div>
    <ConfirmDialog open={dialog} onOpenChange={setDialog} title="Catat pembayaran kasbon" description={`Sisa tagihan ${formatCurrency(debt.remaining_amount)}. Cash langsung dicatat lunas; QRIS hanya simulasi pending.`} actions={<><button className="min-h-10 rounded-control border border-border px-4 text-sm" onClick={() => setDialog(false)}>Batal</button><button form="debt-payment-form" type="submit" disabled={busy} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Memproses...' : 'Buat pembayaran demo'}</button></>}><form id="debt-payment-form" className="grid gap-3" onSubmit={submit}><label className="grid gap-1 text-xs text-muted-foreground">Jumlah<input required type="number" min="0.01" max={debt.remaining_amount} step="0.01" className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={amount} onChange={(event) => setAmount(event.target.value)} /></label><label className="grid gap-1 text-xs text-muted-foreground">Metode<select className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={method} onChange={(event) => setMethod(event.target.value as DebtPaymentMethod)}><option value="cash">Cash</option><option value="qris">QRIS demo</option></select></label>{method === 'qris' && !Number.isInteger(Number(amount)) && <p className="text-xs text-destructive" role="alert">Jumlah QRIS harus bilangan bulat.</p>}</form></ConfirmDialog>
    <ConfirmDialog open={!!cancelId} onOpenChange={(open) => { if (!open) setCancelId(null) }} title="Batalkan pembayaran pending?" description="Pembayaran QRIS demo akan berstatus cancelled. Sisa kasbon tidak berubah." actions={<><button className="min-h-10 rounded-control border border-border px-4 text-sm" onClick={() => setCancelId(null)}>Kembali</button><button className="min-h-10 rounded-control bg-destructive px-4 text-sm font-medium text-white" onClick={() => { if (cancelId) paymentAction(() => cancelDebtPayment(debt.id, cancelId), 'Pembayaran dibatalkan'); setCancelId(null) }}>Batalkan pembayaran</button></>} />
  </div>
}
