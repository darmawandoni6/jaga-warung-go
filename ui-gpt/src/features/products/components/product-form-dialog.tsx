import { useState, type FormEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { CategoryRecord, MutationResult, ProductInput, ProductRecord } from '@/types/catalog.types'

interface ProductFormDialogProps {
  open: boolean
  product: ProductRecord | null
  categories: CategoryRecord[]
  onClose: () => void
  onSave: (input: ProductInput) => MutationResult | void
}

const initialInput: ProductInput = {
  name: '', barcode: '', image_url: '', harga_modal: 0, harga_jual: 0,
  stok: 0, stok_minimum: 0, satuan: '', aktif: true, category_id: '',
}

const fields = [
  { name: 'name', label: 'Nama produk', maxLength: 200, required: true },
  { name: 'barcode', label: 'Barcode', maxLength: 64, required: true },
    { name: 'image_url', label: 'URL gambar', maxLength: 500, required: false },
  { name: 'category_id', label: 'Kategori', required: true },
  { name: 'harga_modal', label: 'Harga modal', required: true },
  { name: 'harga_jual', label: 'Harga jual', required: true },
  { name: 'stok', label: 'Stok', required: true },
  { name: 'stok_minimum', label: 'Stok minimum', required: true },
  { name: 'satuan', label: 'Satuan', maxLength: 20, required: false },
  ] as const

export function ProductFormDialog({ open, product, categories, onClose, onSave }: ProductFormDialogProps) {
  const [form, setForm] = useState<ProductInput>(() => product ? { name: product.name, barcode: product.barcode, image_url: product.image_url, harga_modal: product.harga_modal, harga_jual: product.harga_jual, stok: product.stok, stok_minimum: product.stok_minimum, satuan: product.satuan, aktif: product.aktif, category_id: product.category_id } : { ...initialInput, category_id: categories[0]?.id ?? '' })
  const [errors, setErrors] = useState<Partial<Record<keyof ProductInput, string>>>({})
  const [saving, setSaving] = useState(false)

  function update<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Partial<Record<keyof ProductInput, string>> = {}
    if (!form.name.trim()) nextErrors.name = 'Nama produk wajib diisi.'
    else if (form.name.trim().length > 200) nextErrors.name = 'Nama produk maksimal 200 karakter.'
    if (!form.barcode.trim()) nextErrors.barcode = 'Barcode wajib diisi.'
    else if (form.barcode.trim().length > 64) nextErrors.barcode = 'Barcode maksimal 64 karakter.'
    if (form.image_url.length > 500) nextErrors.image_url = 'URL gambar maksimal 500 karakter.'
    else if (form.image_url && (!URL.canParse(form.image_url) || !/^https?:$/.test(new URL(form.image_url).protocol))) nextErrors.image_url = 'URL gambar harus menggunakan http atau https.'
    if (!form.category_id) nextErrors.category_id = 'Pilih kategori produk.'
    if (!Number.isFinite(form.harga_modal) || form.harga_modal < 0) nextErrors.harga_modal = 'Harga modal harus nol atau lebih.'
    else if (!product && form.harga_modal === 0) nextErrors.harga_modal = 'Harga modal wajib lebih dari nol saat membuat produk.'
    if (!Number.isFinite(form.harga_jual) || form.harga_jual <= 0) nextErrors.harga_jual = 'Harga jual harus lebih dari nol.'
    else if (form.harga_jual <= form.harga_modal) nextErrors.harga_jual = 'Harga jual harus lebih besar dari harga modal.'
    if (!Number.isInteger(form.stok) || form.stok < 0 || (!product && form.stok === 0)) nextErrors.stok = product ? 'Stok harus bilangan bulat nol atau lebih.' : 'Stok awal wajib diisi dan harus lebih dari nol.'
    if (!Number.isInteger(form.stok_minimum) || form.stok_minimum < 0 || (!product && form.stok_minimum === 0)) nextErrors.stok_minimum = product ? 'Stok minimum harus bilangan bulat nol atau lebih.' : 'Stok minimum wajib diisi dan harus lebih dari nol.'
    if (form.satuan.trim().length > 20) nextErrors.satuan = 'Satuan maksimal 20 karakter.'
    else if (product && !form.satuan.trim()) nextErrors.satuan = 'Satuan wajib diisi saat edit.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    try {
      const result = onSave({ ...form, name: form.name.trim(), barcode: form.barcode.trim(), image_url: form.image_url.trim(), satuan: form.satuan.trim() })
      if (result && !result.ok && result.field) setErrors({ [result.field]: result.message })
    } finally {
      setSaving(false)
    }
  }

  return <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen && !saving) onClose() }}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[60] bg-foreground/40" /><Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[90vh] w-[calc(100%-32px)] max-w-[640px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card border border-border bg-card p-5 shadow-md sm:p-6"><div className="mb-6 flex items-start justify-between gap-4"><div><span className="text-xs text-muted-foreground">FORM PRODUK</span><Dialog.Title className="my-1 text-lg font-semibold">{product ? 'Edit produk' : 'Tambah produk'}</Dialog.Title><Dialog.Description className="text-[13px] text-muted-foreground">Lengkapi informasi produk untuk katalog toko.</Dialog.Description></div><Dialog.Close asChild><button className="grid size-8 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-muted" aria-label="Tutup dialog" type="button"><X size={18} /></button></Dialog.Close></div><form onSubmit={submit} noValidate><div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">{fields.map(({ name, label, required, ...fieldProps }) => <label className={`grid min-w-0 gap-2 text-sm font-medium ${name === 'name' || name === 'image_url' ? 'col-span-full' : ''}`} key={name}><span>{label}{(required || (name === 'satuan' && product)) && <b className="ml-1 text-destructive">*</b>}</span>{name === 'category_id' ? <select className="h-10 rounded-control border border-border bg-card px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" aria-invalid={!!errors.category_id} value={form.category_id} onChange={(event) => update('category_id', event.target.value)}><option value="">Pilih kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select> : <input className="h-10 w-full rounded-control border border-border bg-card px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" aria-invalid={!!errors[name]} maxLength={'maxLength' in fieldProps ? fieldProps.maxLength : undefined} type={name.startsWith('harga_') || name === 'stok' || name === 'stok_minimum' ? 'number' : name === 'image_url' ? 'url' : 'text'} min={name.startsWith('harga_') || name === 'stok' || name === 'stok_minimum' ? 0 : undefined} step={name.startsWith('harga_') ? 'any' : name === 'stok' || name === 'stok_minimum' ? 1 : undefined} value={form[name]} onChange={(event) => { const value = name.startsWith('harga_') || name === 'stok' || name === 'stok_minimum' ? Number(event.target.value) : event.target.value; update(name, value as never) }} />}{errors[name] && <small className="text-[12px] font-normal text-destructive" role="alert">{errors[name]}</small>}</label>)}</div><label className="mt-4 inline-flex items-center gap-2 text-sm"><input className="accent-primary" type="checkbox" checked={form.aktif} onChange={(event) => update('aktif', event.target.checked)} />Produk aktif</label><div className="mt-6 flex justify-end gap-2 border-t border-border pt-4"><button className="min-h-10 rounded-control border border-border px-4 text-sm hover:bg-muted" type="button" disabled={saving} onClick={onClose}>Batal</button><button className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={saving}>{saving ? 'Menyimpan...' : product ? 'Simpan perubahan' : 'Tambah produk'}</button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>
}
