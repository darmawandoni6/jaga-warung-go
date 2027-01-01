import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Store, UserRound } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { useToast } from '@/hooks/use-toast'
import { getProfileMock, updateProfileMock } from '@/features/profile/data/profile.data'

export function ProfilePage() {
  const { toast } = useToast()
  const user = getProfileMock()
  const [name, setName] = useState(user?.name ?? '')
  const [busy, setBusy] = useState(false)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const result = updateProfileMock({ name })
    setBusy(false)
    if (!result.ok) {
      toast({ title: 'Profil gagal disimpan', description: result.message, kind: 'error' })
      return
    }
    setName(result.user.name)
    toast({ title: 'Profil diperbarui', description: 'Perubahan tersimpan pada sesi demo lokal.' })
  }

  if (!user) return <p className="rounded-card border border-border bg-card p-6 text-sm text-muted-foreground">Profil tidak tersedia. Masuk kembali ke sesi demo.</p>

  return <div className="grid gap-6"><PageHeader eyebrow="AKUN" title="Profil Saya" description="Kelola informasi profil pada sesi demo lokal." action={<Link className="inline-flex min-h-10 items-center rounded-control border border-border bg-card px-4 text-sm" to="/settings">Pengaturan toko</Link>} /><section className="max-w-2xl rounded-card border border-border bg-card p-5 sm:p-6"><div className="flex items-center gap-3 border-b border-border pb-4"><span className="grid size-10 place-items-center rounded-control bg-primary/10 text-primary"><UserRound size={19} /></span><div><h2 className="font-semibold">Informasi pengguna</h2><p className="mt-1 text-xs text-muted-foreground">Nomor telepon adalah identifier login.</p></div></div><form className="mt-5 grid gap-4" onSubmit={submit}><label className="grid gap-1 text-xs font-medium text-muted-foreground">Nama<input required maxLength={100} autoComplete="name" className="h-11 rounded-control border border-border bg-card px-3 text-sm text-foreground" value={name} onChange={(event) => setName(event.target.value)} /></label><label className="grid gap-1 text-xs font-medium text-muted-foreground">Nomor telepon<input readOnly aria-readonly="true" className="h-11 cursor-not-allowed rounded-control border border-border bg-muted px-3 text-sm text-muted-foreground" value={user.phone} /><span className="text-[11px] font-normal">Nomor login tidak dapat diedit.</span></label><div className="mt-1 flex justify-end"><button disabled={busy || name.trim() === user.name} className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Menyimpan...' : 'Simpan profil demo'}</button></div></form></section><section className="max-w-2xl rounded-card border border-border bg-card p-5 sm:p-6"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-control bg-muted text-muted-foreground"><Store size={19} /></span><div><h2 className="font-semibold">Toko terkait</h2><p className="mt-1 text-xs text-muted-foreground">Informasi toko diatur pada Pengaturan Toko.</p></div></div><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground">Nama toko</dt><dd className="mt-1 font-medium">{user.store_name}</dd></div><div><dt className="text-xs text-muted-foreground">Telepon toko</dt><dd className="mt-1 font-medium">{user.store_phone || '—'}</dd></div><div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Alamat</dt><dd className="mt-1 font-medium">{user.store_address || '—'}</dd></div></dl></section></div>
}
