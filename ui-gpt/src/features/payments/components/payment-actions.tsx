import { useState } from 'react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import type { PaymentRecord } from '@/types/order.types'

export function PaymentActions({ payment, onComplete, onSync, onCancel }: { payment: PaymentRecord; onComplete: () => void; onSync: () => void; onCancel: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  function run(action: () => void) {
    setBusy(true)
    action()
    setBusy(false)
  }

  if (payment.status !== 'pending') return <p className="text-xs text-muted-foreground">Tidak ada aksi tersedia untuk status ini.</p>

  return <>
    <div className="flex flex-wrap gap-2">
      {payment.metode === 'cash' ? <button className="min-h-10 rounded-control bg-primary px-3 text-sm font-medium text-white disabled:opacity-50" disabled={busy} onClick={() => run(onComplete)}>{busy ? 'Memproses...' : 'Tandai lunas demo'}</button> : <button className="min-h-10 rounded-control bg-primary px-3 text-sm font-medium text-white disabled:opacity-50" disabled={busy} onClick={() => run(onSync)}>{busy ? 'Memproses...' : 'Simulasikan sync QRIS'}</button>}
      <button className="min-h-10 rounded-control border border-border px-3 text-sm disabled:opacity-50" disabled={busy} onClick={() => setConfirmOpen(true)}>Batalkan pembayaran</button>
    </div>
    <ConfirmDialog open={confirmOpen} onOpenChange={setConfirmOpen} title="Batalkan pembayaran?" description="Pembayaran demo akan berstatus cancelled dan order kembali ke draft." actions={<><button className="min-h-10 rounded-control border border-border px-4 text-sm" disabled={busy} onClick={() => setConfirmOpen(false)}>Kembali</button><button className="min-h-10 rounded-control bg-destructive px-4 text-sm font-medium text-white disabled:opacity-50" disabled={busy} onClick={() => { run(onCancel); setConfirmOpen(false) }}>{busy ? 'Memproses...' : 'Batalkan'}</button></>} />
  </>
}
