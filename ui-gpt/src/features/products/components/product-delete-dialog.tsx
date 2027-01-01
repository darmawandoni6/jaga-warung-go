import { AlertTriangle } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import type { ProductRecord } from '@/types/catalog.types'

export function ProductDeleteDialog({ product, onClose, onDeactivate, onDelete }: { product: ProductRecord | null; onClose: () => void; onDeactivate: () => void; onDelete: () => void }) {
  const [permanentConfirm, setPermanentConfirm] = useState(false)
  return <ConfirmDialog open={!!product} onOpenChange={(open) => { if (!open) { setPermanentConfirm(false); onClose() } }} title="Kelola penghapusan produk" description={product ? `${product.name}: nonaktifkan untuk mempertahankan data demo, atau hapus permanen untuk menghapus dari dataset lokal.` : ''}>
    {product && <div className="mt-4 grid size-10 place-items-center rounded-control bg-destructive/10 text-destructive"><AlertTriangle size={20} /></div>}
    {!permanentConfirm ? <div className="flex justify-end gap-2"><button className="min-h-10 rounded-control border border-border px-3 text-sm hover:bg-muted" onClick={onClose}>Batal</button><button className="min-h-10 rounded-control border border-warning/30 bg-warning/10 px-3 text-sm font-medium text-warning hover:bg-warning/15" onClick={onDeactivate}>Nonaktifkan produk</button><button className="min-h-10 rounded-control bg-destructive px-3 text-sm font-medium text-white hover:bg-destructive/90" onClick={() => setPermanentConfirm(true)}>Lanjut hapus permanen</button></div> : <div className="mt-4 grid gap-3"><p className="text-[13px] font-medium text-destructive">Tindakan ini tidak dapat dibatalkan.</p><div className="flex justify-end gap-2"><button className="min-h-10 rounded-control border border-border px-3 text-sm hover:bg-muted" onClick={() => setPermanentConfirm(false)}>Kembali</button><button className="min-h-10 rounded-control bg-destructive px-3 text-sm font-medium text-white hover:bg-destructive/90" onClick={onDelete}>Ya, hapus permanen</button></div></div>}
  </ConfirmDialog>
}
