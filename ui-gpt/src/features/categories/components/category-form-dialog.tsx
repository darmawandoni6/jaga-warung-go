import { useState, type FormEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { CategoryRecord, MutationResult } from '@/types/catalog.types'

export function CategoryFormDialog({ open, category, onClose, onSave }: { open: boolean; category: CategoryRecord | null; onClose: () => void; onSave: (name: string) => MutationResult | void }) {
  const [name, setName] = useState(category?.name ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = name.trim()
    if (!value) { setError('Nama kategori wajib diisi.'); return }
    if (value.length > 100) { setError('Nama kategori maksimal 100 karakter.'); return }
    setSaving(true)
    try {
      const result = onSave(value)
      if (result && !result.ok) setError(result.message)
    } finally {
      setSaving(false)
    }
  }

  return <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen && !saving) onClose() }}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[60] bg-foreground/40" /><Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[90vh] w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card border border-border bg-card p-5 shadow-md sm:p-6"><div className="mb-6 flex items-start justify-between gap-4"><div><span className="text-xs text-muted-foreground">KATEGORI PRODUK</span><Dialog.Title className="my-1 text-lg font-semibold">{category ? 'Edit kategori' : 'Tambah kategori'}</Dialog.Title><Dialog.Description className="text-[13px] text-muted-foreground">Gunakan nama yang mudah dikenali tim toko.</Dialog.Description></div><Dialog.Close asChild><button className="grid size-8 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-muted" aria-label="Tutup dialog"><X size={18} /></button></Dialog.Close></div><form onSubmit={submit} noValidate><label className="grid min-w-0 gap-2 text-sm font-medium"><span>Nama kategori <b className="text-destructive">*</b></span><input className="h-10 w-full rounded-control border border-border bg-card px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" maxLength={100} aria-invalid={!!error} value={name} onChange={(event) => { setName(event.target.value); setError('') }} placeholder="Contoh: Sembako" /></label>{error && <p className="mt-2 text-[12px] font-normal text-destructive" role="alert">{error}</p>}<div className="mt-6 flex justify-end gap-2 border-t border-border pt-4"><button className="min-h-10 rounded-control border border-border px-4 text-sm hover:bg-muted" type="button" disabled={saving} onClick={onClose}>Batal</button><button className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={saving}>{saving ? 'Menyimpan...' : category ? 'Simpan perubahan' : 'Tambah kategori'}</button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>
}
