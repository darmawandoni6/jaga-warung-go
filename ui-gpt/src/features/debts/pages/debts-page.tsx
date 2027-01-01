import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CircleDollarSign, Plus, Search } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { createDebt, getDebtSummary, listDebts } from '@/features/debts/data/debts.data'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency, formatDate } from '@/lib/format'
import { formatDebtReference } from '@/lib/debt-status'
import type { DebtStatus } from '@/types/debt.types'

const pageSize = 8

export function DebtsPage() {
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [reason, setReason] = useState('')
  void version
  const summary = getDebtSummary()
  const result = listDebts({ search, status: status === 'all' ? undefined : status as DebtStatus, page, per_page: pageSize })

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const created = createDebt({ customer_name: name, customer_phone: phone, amount: Number(amount), due_date: dueDate, reason })
    setBusy(false)
    if (!created.ok) {
      toast({ title: 'Kasbon gagal dibuat', description: created.message, kind: 'error' })
      return
    }
    setOpen(false)
    setName(''); setPhone(''); setAmount(''); setDueDate(''); setReason(''); setPage(1)
    setVersion((current) => current + 1)
    toast({ title: 'Kasbon dibuat', description: `${created.debt.customer_name} ditambahkan ke data demo lokal.` })
  }

  return <div className="grid gap-6">
    <PageHeader eyebrow="KASBON PELANGGAN" title="Debts / Kasbon" description="Pantau saldo piutang pelanggan. Semua data dan pembayaran hanya simulasi lokal." action={<button className="inline-flex min-h-10 items-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white" onClick={() => setOpen(true)}><Plus size={16} />Buat kasbon</button>} />
    <div className="grid gap-4 sm:grid-cols-3">{[['Total outstanding', summary.total_outstanding, 'Sisa yang belum dibayar'], ['Total dibuat', summary.total_created, 'Nilai seluruh kasbon'], ['Total terbayar', summary.total_paid, 'Akumulasi pembayaran']].map(([label, value, helper]) => <article key={String(label)} className="rounded-card border border-border bg-card p-5"><span className="grid size-9 place-items-center rounded-control bg-primary/10 text-primary"><CircleDollarSign size={18} /></span><p className="mt-3 text-sm text-muted-foreground">{label}</p><strong className="mt-1 block text-xl tabular-nums">{formatCurrency(Number(value))}</strong><small className="mt-1 block text-xs text-muted-foreground">{helper}</small></article>)}</div>
    <section className="overflow-hidden rounded-card border border-border bg-card"><div className="flex flex-wrap gap-3 border-b border-border p-4 sm:px-6"><label className="flex h-10 min-w-48 flex-1 items-center gap-2 rounded-control border border-border px-3 text-muted-foreground"><Search size={16} /><input className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none" aria-label="Cari pelanggan kasbon" placeholder="Cari nama atau telepon" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} /></label><select className="h-10 rounded-control border border-border bg-card px-3 text-sm" aria-label="Filter status kasbon" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="all">Semua status</option><option value="active">Active</option><option value="paid">Paid</option></select></div><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-muted text-xs text-muted-foreground"><tr>{['Pelanggan', 'Nominal', 'Sisa', 'Jatuh tempo', 'Status', 'Overdue', 'Aksi'].map((label) => <th key={label} className="h-11 px-4 font-medium first:pl-6">{label}</th>)}</tr></thead><tbody>{result.list.map((debt) => <tr key={debt.id} className="border-t border-border text-[13px]"><td className="h-16 px-4 pl-6"><strong>{debt.customer_name}</strong><small className="mt-1 block text-xs text-muted-foreground">{debt.customer_phone} · {formatDebtReference(debt.id)}</small></td><td className="px-4 tabular-nums">{formatCurrency(debt.amount)}</td><td className="px-4 font-medium tabular-nums">{formatCurrency(debt.remaining_amount)}</td><td className="px-4">{formatDate(debt.due_date)}</td><td className="px-4"><StatusBadge status={debt.status === 'paid' ? 'paid' : 'active'}>{debt.status === 'paid' ? 'Lunas' : 'Aktif'}</StatusBadge></td><td className="px-4">{debt.is_overdue ? <span className="font-medium text-destructive">Terlambat</span> : <span className="text-muted-foreground">—</span>}</td><td className="px-4"><Link className="font-medium text-primary hover:underline" to={`/debts/${debt.id}`}>Detail</Link></td></tr>)}</tbody></table>{!result.list.length && <EmptyState icon={CircleDollarSign} title="Kasbon tidak ditemukan" description="Ubah pencarian atau filter, atau buat kasbon baru." />}</div><div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6"><span>{result.total} kasbon</span><div className="flex items-center gap-2"><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /></button><span>{page} / {Math.max(1, result.total_page)}</span><button className="grid size-8 place-items-center rounded-control border border-border disabled:opacity-40" aria-label="Halaman berikutnya" disabled={page >= result.total_page} onClick={() => setPage((current) => current + 1)}><ChevronRight size={16} /></button></div></div></section>
    <ConfirmDialog open={open} onOpenChange={setOpen} title="Buat kasbon" description="Data hanya disimpan di state demo lokal." actions={<><button className="min-h-10 rounded-control border border-border px-4 text-sm" onClick={() => setOpen(false)}>Batal</button><button type="submit" form="debt-create-form" disabled={busy} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Menyimpan...' : 'Buat kasbon demo'}</button></>}><form id="debt-create-form" className="grid gap-3" onSubmit={submit}><label className="grid gap-1 text-xs text-muted-foreground">Nama pelanggan<input required maxLength={200} className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={name} onChange={(event) => setName(event.target.value)} /></label><label className="grid gap-1 text-xs text-muted-foreground">Telepon<input required maxLength={20} className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={phone} onChange={(event) => setPhone(event.target.value)} /></label><label className="grid gap-1 text-xs text-muted-foreground">Nominal<input required min="1" step="0.01" type="number" className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={amount} onChange={(event) => setAmount(event.target.value)} /></label><label className="grid gap-1 text-xs text-muted-foreground">Jatuh tempo<input required type="date" className="h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label><label className="grid gap-1 text-xs text-muted-foreground">Alasan (opsional)<textarea maxLength={255} className="min-h-20 rounded-control border border-border bg-card p-3 text-sm text-foreground" value={reason} onChange={(event) => setReason(event.target.value)} /></label></form></ConfirmDialog>
  </div>
}
