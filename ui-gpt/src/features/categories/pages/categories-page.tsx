import { useMemo, useState } from 'react'
import { AlertTriangle, Ellipsis, Folder, Package, Plus, Search, Tag } from 'lucide-react'
import { formatDate, formatNumber } from '@/lib/format'
import { useToast } from '@/hooks/use-toast'
import { createCatalogCategory, deleteCatalogCategory, listCatalogCategoriesWithCount, updateCatalogCategory } from '@/features/categories/data/categories.data'
import { PageHeader } from '@/components/shared/page-header'
import { CategoryFormDialog } from '@/features/categories/components/category-form-dialog'
import type { CategoryRecord } from '@/types/catalog.types'

export function CategoriesPage() {
  const { toast } = useToast()
  const [version, setVersion] = useState(0)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<CategoryRecord | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<CategoryRecord | null>(null)
  void version
  const categories = listCatalogCategoriesWithCount()
  const filtered = useMemo(() => categories.filter((category) => category.name.toLowerCase().includes(search.toLowerCase().trim())), [categories, search])
  const productTotal = categories.reduce((sum, category) => sum + category.product_count, 0)

  function refresh() { setVersion((current) => current + 1) }
  function startCreate() { setEditing(null); setFormOpen(true) }
  function startEdit(category: CategoryRecord) { setEditing(category); setFormOpen(true) }
  function save(name: string) {
    const result = editing ? updateCatalogCategory(editing.id, { name }) : createCatalogCategory({ name })
    if (!result.ok) { toast({ title: 'Kategori belum tersimpan', description: result.message, kind: 'error' }); return }
    setFormOpen(false); refresh(); toast({ title: editing ? 'Kategori diperbarui' : 'Kategori ditambahkan', description: `${name} tersimpan pada data demo.` })
  }
  function remove() {
    if (!deleting) return
    const result = deleteCatalogCategory(deleting.id)
    if (!result.ok) { toast({ title: 'Kategori belum dapat dihapus', description: result.message, kind: 'error' }); return }
    toast({ title: 'Kategori dihapus', description: `${deleting.name} dihapus dari data demo.` }); setDeleting(null); refresh()
  }

  return <div className="grid gap-6">
    <PageHeader eyebrow="MANAJEMEN KATALOG" title="Kategori" description="Kelompokkan produk agar katalog toko lebih mudah dikelola." action={<button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" onClick={startCreate}><Plus size={16} /> Tambah kategori</button>} />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1.6fr]">
      <article className="flex min-h-20 items-center gap-3 rounded-card border border-border bg-card p-5"><span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary/10 text-primary"><Folder size={18} /></span><span className="grid gap-1"><small className="text-xs text-muted-foreground">Total kategori</small><strong className="text-2xl font-semibold leading-tight tabular-nums">{formatNumber(categories.length)}</strong></span></article>
      <article className="flex min-h-20 items-center gap-3 rounded-card border border-border bg-card p-5"><span className="grid size-10 shrink-0 place-items-center rounded-control bg-muted text-muted-foreground"><Package size={18} /></span><span className="grid gap-1"><small className="text-xs text-muted-foreground">Produk terkategori</small><strong className="text-2xl font-semibold leading-tight tabular-nums">{formatNumber(productTotal)}</strong></span></article>
      <div className="flex min-h-20 items-center gap-3 rounded-card border border-border bg-primary/5 px-5 py-4"><span className="grid size-8 shrink-0 place-items-center rounded-control bg-primary/10 text-primary"><Tag size={16} /></span><p className="text-[13px] text-muted-foreground">Kategori membantu tim menemukan produk lebih cepat saat melayani pelanggan.</p></div>
    </div>
    <section className="min-w-0 overflow-hidden rounded-card border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6"><div><h2 className="text-sm font-medium">Semua kategori</h2><p className="mt-1 text-[13px] text-muted-foreground">{categories.length} kategori dalam katalog produk</p></div><label className="flex h-10 w-full max-w-[280px] items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"><Search size={15} /><input className="min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" aria-label="Cari kategori" placeholder="Cari kategori..." value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] border-collapse text-left"><thead className="bg-muted text-[13px] font-medium text-muted-foreground"><tr><th className="h-11 border-b border-border px-4 sm:pl-6">Nama kategori</th><th className="h-11 border-b border-border px-4">Jumlah produk</th><th className="h-11 border-b border-border px-4">Dibuat</th><th className="h-11 border-b border-border px-4 text-right sm:pr-6">Aksi</th></tr></thead><tbody>{filtered.map((category) => <tr className="border-b border-border last:border-0 hover:bg-muted/40" key={category.id}><td className="h-16 px-4 sm:pl-6"><span className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-control bg-primary/10 text-primary"><Folder size={17} /></span><strong className="text-sm font-medium">{category.name}</strong></span></td><td className="px-4"><span className="inline-flex items-center gap-2 text-[13px] tabular-nums"><Package className="text-muted-foreground" size={14} />{category.product_count}</span></td><td className="px-4 text-[13px] text-muted-foreground">{formatDate(category.created_at)}</td><td className="px-4 sm:pr-6"><div className="flex justify-end gap-1"><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Edit ${category.name}`} title="Edit kategori" onClick={() => startEdit(category)}><Ellipsis size={17} /></button><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-destructive" aria-label={`Hapus ${category.name}`} title={category.product_count ? 'Kategori masih memiliki produk' : 'Hapus kategori'} disabled={category.product_count > 0} onClick={() => setDeleting(category)}><AlertTriangle size={16} /></button></div></td></tr>)}{filtered.length === 0 && <tr><td colSpan={4}><div className="flex min-h-56 flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground"><span className="grid size-10 place-items-center rounded-control bg-muted"><Search size={18} /></span><strong className="text-sm font-medium text-foreground">{categories.length === 0 ? 'Belum ada kategori' : 'Kategori tidak ditemukan'}</strong><small className="text-[13px]">{categories.length === 0 ? 'Tambahkan kategori untuk mengelompokkan produk.' : 'Coba kata kunci lain.'}</small>{categories.length > 0 && <button className="mt-1 text-[13px] font-medium text-primary hover:underline" onClick={() => setSearch('')}>Hapus pencarian</button>}</div></td></tr>}</tbody></table></div>
    </section>
    <CategoryFormDialog open={formOpen} category={editing} onClose={() => setFormOpen(false)} onSave={save} />
    {deleting && <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleting(null) }}><section className="relative w-full max-w-[440px] rounded-card border border-border bg-card p-6 shadow-md" role="dialog" aria-modal="true" aria-labelledby="delete-category-title"><div className="grid size-10 place-items-center rounded-control bg-destructive/10 text-destructive"><AlertTriangle size={21} /></div><h2 className="my-4 text-lg font-semibold" id="delete-category-title">Hapus kategori?</h2><p className="text-[13px] text-muted-foreground"><strong className="font-medium text-foreground">{deleting.name}</strong> akan dihapus dari data demo. Kategori yang masih memiliki produk tidak dapat dihapus.</p><div className="mt-6 flex justify-end gap-2 border-t border-border pt-4"><button className="inline-flex min-h-10 items-center justify-center rounded-control border border-border bg-card px-4 text-sm font-medium hover:bg-muted" onClick={() => setDeleting(null)}>Batal</button><button className="inline-flex min-h-10 items-center justify-center rounded-control border border-transparent bg-destructive px-4 text-sm font-medium text-white hover:bg-destructive/90" onClick={remove}>Hapus kategori</button></div></section></div>}
  </div>
}
