import { AlertTriangle } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import type { CategoryRecord } from '@/types/catalog.types'

export function CategoryDeleteDialog({ category, onClose, onConfirm }: { category: CategoryRecord | null; onClose: () => void; onConfirm: () => void }) {
  return <ConfirmDialog open={!!category} onOpenChange={(open) => { if (!open) onClose() }} title="Hapus kategori?" description={category ? `${category.name} akan dihapus dari data demo. Kategori yang masih memiliki produk tidak dapat dihapus.` : ''}>
    {category && <div className="grid size-10 place-items-center rounded-control bg-destructive/10 text-destructive"><AlertTriangle size={20} /></div>}
    <div className="flex justify-end gap-2"><button className="min-h-10 rounded-control border border-border px-4 text-sm hover:bg-muted" onClick={onClose}>Batal</button><button className="min-h-10 rounded-control bg-destructive px-4 text-sm font-medium text-white hover:bg-destructive/90" onClick={onConfirm}>Hapus kategori</button></div>
  </ConfirmDialog>
}
