import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import type { CategoryRecord } from '@/types/catalog.types'

export function CategoryFormDialog({ open, category, onClose, onSave }: { open: boolean; category: CategoryRecord | null; onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const formKey = category?.id ?? 'new'
  const [formFor, setFormFor] = useState<string | null>(null)
  if (!open) return null
  if (formFor !== formKey) { setFormFor(formKey); setName(category?.name ?? ''); setError('') }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = name.trim()
    if (!value) { setError('Nama kategori wajib diisi.'); return }
    if (value.length > 100) { setError('Nama kategori maksimal 100 karakter.'); return }
    onSave(value)
  }
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="relative max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-card border border-border bg-card p-5 shadow-md sm:p-6" role="dialog" aria-modal="true" aria-labelledby="category-dialog-title"><div className="mb-6 flex items-start justify-between gap-4"><div><span className="text-xs text-muted-foreground">KATEGORI PRODUK</span><h2 className="my-1 text-lg font-semibold" id="category-dialog-title">{category ? 'Edit kategori' : 'Tambah kategori'}</h2><p className="text-[13px] text-muted-foreground">Gunakan nama yang mudah dikenali tim toko.</p></div><button className="grid size-8 shrink-0 place-items-center rounded-control border-0 bg-transparent text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" aria-label="Tutup dialog" type="button" onClick={onClose}><X size={18} /></button></div><form onSubmit={submit} noValidate><label className="grid min-w-0 gap-2 text-sm font-medium"><span>Nama kategori <b className="text-destructive">*</b></span><input className="h-10 w-full rounded-control border border-border bg-card px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" maxLength={100} autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Sembako" /></label>{error && <p className="mt-3 rounded-control bg-destructive/5 px-3 py-2 text-[13px] text-destructive" role="alert">{error}</p>}<div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4"><button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" type="button" onClick={onClose}>Batal</button><button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" type="submit">{category ? 'Simpan perubahan' : 'Tambah kategori'}</button></div></form></section></div>
}
