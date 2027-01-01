import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Eye, EyeOff, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!oldPassword || !newPassword) { setError('Password lama dan baru wajib diisi.'); return }
    if (newPassword.length < 8) { setError('Password baru minimal 8 karakter.'); return }
    if (newPassword !== confirmPassword) { setError('Konfirmasi password tidak cocok.'); return }
    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setError('')
    onOpenChange(false)
    toast({ title: 'Password demo diperbarui', description: 'Perubahan ini hanya simulasi lokal.' })
  }

  return <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) { setOldPassword(''); setNewPassword(''); setConfirmPassword(''); setError('') } onOpenChange(nextOpen) }}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[60] bg-foreground/40" /><Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[90vh] w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card border border-border bg-card p-5 shadow-md sm:p-6"><div className="flex items-start justify-between gap-4"><div><Dialog.Title className="text-lg font-semibold">Ubah password demo</Dialog.Title><Dialog.Description className="mt-1 text-[13px] text-muted-foreground">Simulasi lokal; tidak mengubah kredensial backend.</Dialog.Description></div><Dialog.Close asChild><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-muted" aria-label="Tutup dialog"><X size={17} /></button></Dialog.Close></div><form className="mt-5 grid gap-4" onSubmit={submit} noValidate>{[['Password saat ini', oldPassword, setOldPassword], ['Password baru', newPassword, setNewPassword], ['Konfirmasi password baru', confirmPassword, setConfirmPassword]].map(([label, value, setter], index) => <label className="grid gap-2 text-sm font-medium" key={label as string}>{label as string}<span className="relative"><input className="h-10 w-full rounded-control border border-border bg-card px-3 pr-10 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" type={visible ? 'text' : 'password'} autoComplete={index === 0 ? 'current-password' : 'new-password'} value={value as string} onChange={(event) => (setter as (value: string) => void)(event.target.value)} /><button className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground" type="button" aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setVisible((current) => !current)}>{visible ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>)}{error && <p className="rounded-control bg-destructive/5 px-3 py-2 text-[13px] text-destructive" role="alert">{error}</p>}<div className="mt-2 flex justify-end gap-2 border-t border-border pt-4"><Dialog.Close asChild><button className="min-h-10 rounded-control border border-border px-4 text-sm hover:bg-muted" type="button">Batal</button></Dialog.Close><button className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90" type="submit">Simpan</button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>
}
