import { useState } from 'react'
import { Bell, ChevronDown, CircleAlert, CircleDollarSign, LogOut, Menu, Package, Settings, UserRound, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/auth-context'
import { AppNavigation } from '@/components/layout/app-navigation'

export function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const name = user?.name ?? 'Andi Pratama'
  const initials = name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  function doLogout() {
    logout()
    navigate('/login')
  }

  return <header className="app-header">
    <div className="header-inner">
      <Link to="/dashboard" className="brand"><span className="brand-mark"><span /></span><span className="brand-word">jaga<span>warung</span></span></Link>
      <div className="desktop-nav"><AppNavigation /></div>
      <div className="header-actions">
        <div className="menu-wrap"><button className={`icon-button${notificationsOpen ? ' selected' : ''}`} aria-label="Notifikasi" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileOpen(false) }}><Bell size={19} /><span className="notification-count">4</span></button>{notificationsOpen && <div className="popover notification-popover"><div className="popover-heading"><div><strong>Notifikasi</strong><small>4 pemberitahuan terbaru</small></div><button className="small-icon" aria-label="Tutup notifikasi" onClick={() => setNotificationsOpen(false)}><X size={16} /></button></div><div className="notification-row"><span className="notification-icon warning"><Package size={16} /></span><div><strong>Stok produk menipis</strong><p>3 produk mencapai batas stok minimum.</p></div><span className="notification-dot" /></div><div className="notification-row"><span className="notification-icon danger"><CircleAlert size={16} /></span><div><strong>Kasbon jatuh tempo</strong><p>1 kasbon pelanggan melewati jatuh tempo.</p></div><span className="notification-dot" /></div><div className="notification-row"><span className="notification-icon info"><CircleDollarSign size={16} /></span><div><strong>Pembayaran menunggu</strong><p>2 pembayaran pesanan masih pending.</p></div><span className="notification-dot" /></div><button className="popover-footer" onClick={() => { setNotificationsOpen(false); navigate('/products') }}>Lihat produk stok rendah</button></div>}</div>
        <div className="menu-wrap"><button className={`profile-trigger${profileOpen ? ' selected' : ''}`} aria-expanded={profileOpen} onClick={() => { setProfileOpen(!profileOpen); setNotificationsOpen(false) }}><span className="avatar">{initials}</span><span className="profile-label"><strong>{name}</strong><small>{user?.store_name ?? 'Toko Nusantara'}</small></span><ChevronDown size={15} /></button>{profileOpen && <div className="popover profile-popover"><div className="profile-popover-head"><span className="avatar large">{initials}</span><div><strong>{name}</strong><small>{user?.store_name ?? 'Toko Nusantara'}</small></div></div><Link to="/profile" onClick={() => setProfileOpen(false)}><UserRound size={16} /> Profil Saya</Link><Link to="/settings" onClick={() => setProfileOpen(false)}><Settings size={16} /> Pengaturan Toko</Link><button className="logout-link" onClick={() => { setProfileOpen(false); setLogoutConfirm(true) }}><LogOut size={16} /> Keluar</button></div>}</div>
        <button className="mobile-menu-button" aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
    </div>
    {mobileOpen && <div className="mobile-nav"><AppNavigation /></div>}
    {logoutConfirm && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLogoutConfirm(false) }}><section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-title"><div className="confirm-icon"><LogOut size={20} /></div><h2 id="logout-title">Keluar dari akun demo?</h2><p>Sesi mock lokal akan dihapus dan aplikasi kembali ke halaman masuk.</p><div className="dialog-actions"><button className="button secondary" onClick={() => setLogoutConfirm(false)}>Batal</button><button className="button primary" onClick={doLogout}>Keluar</button></div></section></div>}
  </header>
}
