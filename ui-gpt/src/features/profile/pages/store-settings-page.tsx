import { useState } from 'react'
import { ImageOff, Store } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { useToast } from '@/hooks/use-toast'
import { getProfileMock, updateStoreSettingsMock } from '@/features/profile/data/profile.data'

function validHttpUrl(value: string) {
  if (!value.trim()) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function StoreSettingsPage() {
  const { toast } = useToast()
  const user = getProfileMock()
  const [storeName, setStoreName] = useState(user?.store_name ?? '')
  const [storeAddress, setStoreAddress] = useState(user?.store_address ?? '')
  const [storePhone, setStorePhone] = useState(user?.store_phone ?? '')
  const [storeLogo, setStoreLogo] = useState(user?.store_logo ?? '')
  const [logoFailed, setLogoFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const invalidLogo = !validHttpUrl(storeLogo)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (invalidLogo) {
      toast({ title: 'URL logo tidak valid', description: 'Gunakan URL HTTP atau HTTPS, atau kosongkan field logo.', kind: 'error' })
      return
    }
    setBusy(true)
    const result = updateStoreSettingsMock({ store_name: storeName, store_address: storeAddress, store_phone: storePhone, store_logo: storeLogo })
    setBusy(false)
    if (!result.ok) {
      toast({ title: 'Pengaturan gagal disimpan', description: result.message, kind: 'error' })
      return
    }
    toast({ title: 'Pengaturan toko diperbarui', description: 'Perubahan tersimpan pada sesi demo lokal.' })
  }

  if (!user) return <p className="rounded-card border border-border bg-card p-6 text-sm text-muted-foreground">Pengaturan toko tidak tersedia. Masuk kembali ke sesi demo.</p>

  return <div className="grid gap-6"><PageHeader eyebrow="IDENTITAS TOKO" title="Pengaturan Toko" description="Perbarui identitas toko untuk tampilan prototipe. Tidak ada upload file atau sinkronisasi backend." action={<span className="inline-flex min-h-9 items-center rounded-control border border-border bg-card px-3 text-xs text-muted-foreground">Demo lokal</span>} /><section className="max-w-3xl rounded-card border border-border bg-card p-5 sm:p-6"><div className="flex items-center gap-3 border-b border-border pb-4"><span className="grid size-10 place-items-center rounded-control bg-primary/10 text-primary"><Store size={19} /></span><div><h2 className="font-semibold">Identitas toko</h2><p className="mt-1 text-xs text-muted-foreground">Nama toko tampil di header aplikasi.</p></div></div><form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submit}><label className="grid gap-1 text-xs font-medium text-muted-foreground sm:col-span-2">Nama toko<input required maxLength={100} className="h-11 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={storeName} onChange={(event) => setStoreName(event.target.value)} /></label><label className="grid gap-1 text-xs font-medium text-muted-foreground sm:col-span-2">Alamat toko<textarea maxLength={255} rows={3} className="rounded-control border border-border bg-card p-3 text-sm text-foreground" value={storeAddress} onChange={(event) => setStoreAddress(event.target.value)} /></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Telepon toko<input maxLength={15} inputMode="tel" className="h-11 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={storePhone} onChange={(event) => setStorePhone(event.target.value)} /></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Logo toko (URL)<input type="url" placeholder="https://contoh.id/logo.png" className={`h-11 rounded-control border bg-card px-3 text-sm text-foreground ${invalidLogo ? 'border-destructive' : 'border-border'}`} value={storeLogo} onChange={(event) => { setStoreLogo(event.target.value); setLogoFailed(false) }} aria-invalid={invalidLogo} /><span className="text-[11px] font-normal">URL HTTP/HTTPS saja. Preview opsional; upload tidak tersedia.</span></label>{invalidLogo && <p className="text-xs text-destructive sm:col-span-2" role="alert">Masukkan URL HTTP/HTTPS yang valid.</p>}{storeLogo.trim() && validHttpUrl(storeLogo) && <div className="flex items-center gap-3 rounded-control border border-border p-3 sm:col-span-2">{!logoFailed ? <img src={storeLogo} alt="Preview logo toko" className="size-16 rounded-control border border-border object-contain" onError={() => setLogoFailed(true)} /> : <span className="grid size-16 place-items-center rounded-control bg-muted text-muted-foreground"><ImageOff size={20} /></span>}<span className="text-xs text-muted-foreground">{logoFailed ? 'Preview gambar tidak dapat dimuat. URL tetap bisa disimpan.' : 'Preview logo dari URL.'}</span></div>}<div className="flex justify-end sm:col-span-2"><button disabled={busy || invalidLogo} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Menyimpan...' : 'Simpan pengaturan demo'}</button></div></form></section></div>
}
