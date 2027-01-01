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
    const result = await login({ phone, password })
    setLoading(false)
    if (!result.success) { setError(result.message); return }
    navigate('/dashboard')
  }

  return <main className="login-page"><section className="login-story"><div className="login-story-inner"><div className="brand login-brand"><span className="brand-mark"><span /></span><span className="brand-word">jaga<span>warung</span></span></div><div className="story-copy"><span className="eyebrow"><Sparkles size={14} /> Teman tumbuh usaha</span><h1>Warung rapi,<br /><span>usaha makin pasti.</span></h1><p>Kelola penjualan, stok, dan pelanggan dalam satu tempat. Fokus melayani, biar operasional lebih teratur.</p><div className="story-points"><div><span><ShoppingBag size={16} /></span>Penjualan tercatat rapi</div><div><span><LockKeyhole size={16} /></span>Semua kebutuhan dalam satu tempat</div></div></div><div className="story-bottom">Solusi sederhana untuk usaha sehari-hari</div></div></section><section className="login-form-side"><form className="login-card" onSubmit={submit}><div className="login-mobile-brand brand"><span className="brand-mark"><span /></span><span className="brand-word">jaga<span>warung</span></span></div><span className="login-kicker">SELAMAT DATANG KEMBALI</span><h2>Masuk ke akunmu</h2><p className="login-subtitle">Isi detail akun untuk melanjutkan ke dashboard.</p><label className="field-label" htmlFor="phone">Nomor telepon</label><div className="input-wrap"><Phone size={17} /><input id="phone" type="tel" autoComplete="tel" placeholder="Contoh: 081234567890" value={phone} onChange={(event) => setPhone(event.target.value)} /></div><label className="field-label password-label" htmlFor="password">Password</label><div className="input-wrap"><LockKeyhole size={17} /><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{error && <p role="alert" className="form-error">{error}</p>}<button className="button primary login-submit" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Memeriksa...</> : 'Masuk ke Dashboard'}</button><div className="demo-note"><span className="demo-note-dot" /><span><strong>Mode demo lokal</strong><br />Coba 081234567890 · password123</span></div><p className="login-footnote">Dengan masuk, kamu menyetujui penggunaan aplikasi ini sesuai kebijakan toko.</p></form></section></main>
}
