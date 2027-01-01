import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, LockKeyhole, Phone, ShoppingBag, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/auth-context'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!/^\+?[0-9\s-]{8,16}$/.test(phone.trim())) { setError('Masukkan nomor telepon yang valid.'); return }
    if (password.length < 6) { setError('Password minimal 6 karakter.'); return }
    setLoading(true)
    try {
      const result = await login({ phone, password })
      if (!result.success) { setError(result.message); return }
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return <main className="grid min-h-screen grid-cols-2 bg-card max-md:grid-cols-1"><section className="relative min-h-screen overflow-hidden bg-primary text-white max-md:hidden"><div className="ml-auto flex min-h-screen max-w-[640px] flex-col px-16 py-8"><div className="inline-flex shrink-0 items-center gap-2"><span className="grid size-8 place-items-center rounded-control bg-white/15"><span className="size-3 rounded border-2 border-white" /></span><span className="text-lg font-semibold">jaga<span>warung</span></span></div><div className="my-auto py-8"><span className="inline-flex items-center gap-2 text-xs"><Sparkles size={14} /> Teman tumbuh usaha</span><h1 className="my-6 text-[28px] font-semibold leading-tight">Warung rapi,<br /><span className="text-white/80">usaha makin pasti.</span></h1><p className="max-w-[400px] text-sm leading-relaxed text-white/90">Kelola penjualan, stok, dan pelanggan dalam satu tempat. Fokus melayani, biar operasional lebih teratur.</p><div className="mt-8 grid gap-4 text-sm"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-control bg-white/15"><ShoppingBag size={16} /></span>Penjualan tercatat rapi</div><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-control bg-white/15"><LockKeyhole size={16} /></span>Semua kebutuhan dalam satu tempat</div></div></div><div className="text-xs text-white/80">Solusi sederhana untuk usaha sehari-hari</div></div></section><section className="grid min-h-screen place-items-center bg-background p-8 max-md:px-4 max-md:py-6"><form className="w-full max-w-[400px] rounded-card border border-border bg-card p-8 max-md:p-6" onSubmit={submit}><div className="mb-8 hidden items-center gap-2 max-md:inline-flex"><span className="grid size-8 place-items-center rounded-control bg-primary"><span className="size-3 rounded border-2 border-white" /></span><span className="text-lg font-semibold">jaga<span className="text-primary">warung</span></span></div><span className="text-xs font-medium text-primary">SELAMAT DATANG KEMBALI</span><h2 className="my-2 text-[28px] font-semibold leading-tight">Masuk ke akunmu</h2><p className="mb-6 text-[13px] text-muted-foreground">Isi detail akun untuk melanjutkan ke dashboard.</p><label className="mb-2 block text-sm font-medium" htmlFor="phone">Nomor telepon</label><div className="flex h-11 items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"><Phone size={17} /><input className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" id="phone" type="tel" autoComplete="tel" placeholder="Contoh: 081234567890" value={phone} onChange={(event) => setPhone(event.target.value)} /></div><label className="mb-2 mt-4 block text-sm font-medium" htmlFor="password">Password</label><div className="flex h-11 items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"><LockKeyhole size={17} /><input className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" className="grid size-8 shrink-0 place-items-center rounded-control border-0 bg-transparent text-muted-foreground hover:bg-muted" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{error && <p role="alert" className="mt-3 text-[13px] text-destructive">{error}</p>}<button className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={loading}>{loading ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Memeriksa...</> : 'Masuk ke Dashboard'}</button><div className="mt-4 flex items-start gap-2 rounded-control border border-border bg-muted p-3 text-xs text-muted-foreground"><span className="mt-1 size-2 shrink-0 rounded-full bg-primary" /><span><strong className="font-medium text-foreground">Mode demo lokal</strong><br />Coba 081234567890 · password123</span></div><p className="mt-4 text-center text-xs text-muted-foreground">Dengan masuk, kamu menyetujui penggunaan aplikasi ini sesuai kebijakan toko.</p></form></section></main>
}
