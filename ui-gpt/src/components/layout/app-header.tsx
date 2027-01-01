import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, LogOut, Menu, Settings, UserRound, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { AppNavigation } from '@/components/layout/app-navigation'
import { ChangePasswordDialog } from '@/features/auth/components/change-password-dialog'
import { useAuth } from '@/features/auth/auth-context'
import { listNotifications } from '@/features/notifications/data/notifications.data'

export function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const notifications = listNotifications()
  const name = user?.name ?? 'Andi Pratama'
  const initials = name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (!notificationsRef.current?.contains(target)) setNotificationsOpen(false)
      if (!profileRef.current?.contains(target)) setProfileOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  function openNotification(type: string, id: string) {
    setNotificationsOpen(false)
    if (type === 'debt_overdue') navigate(`/debts/${id}`)
    else if (type === 'payment_pending') navigate(`/payments/${id}`)
    else navigate('/products', { state: { highlightProductId: id } })
  }

  function doLogout() {
    logout()
    navigate('/login')
  }

  return <>
    <header className="relative z-20 h-16 shrink-0 border-b border-border bg-card md:h-[72px]"><div className="mx-auto flex h-full w-full max-w-[1440px] items-center gap-3 px-4 md:gap-6 md:px-8">
      <Link to="/dashboard" className="inline-flex shrink-0 items-center gap-2"><span className="grid size-8 place-items-center rounded-control bg-primary"><span className="relative size-3 rounded border-2 border-white after:absolute after:-right-1 after:-top-1 after:size-1 after:rounded-full after:bg-white after:content-['']" /></span><span className="text-lg font-semibold text-foreground">jaga<span className="text-primary">warung</span></span></Link>
      <div className="hidden min-w-0 flex-1 xl:block"><AppNavigation /></div>
      <div className="ml-auto flex items-center gap-1 md:gap-3">
        <div className="relative" ref={notificationsRef}><button className={`relative grid size-10 place-items-center rounded-control text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${notificationsOpen ? ' bg-muted text-primary' : ''}`} aria-label={`Notifikasi, ${notifications.length} item`} aria-haspopup="dialog" aria-controls="notifications-popover" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((current) => !current); setProfileOpen(false) }}><Bell size={19} />{notifications.length > 0 && <span className="absolute right-1 top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">{notifications.length}</span>}</button>
          {notificationsOpen && <div id="notifications-popover" role="dialog" aria-label="Notifikasi" className="absolute right-0 top-[calc(100%+8px)] z-30 max-h-[min(480px,calc(100dvh-88px))] w-[min(360px,calc(100vw-32px))] overflow-y-auto rounded-control border border-border bg-card shadow-md max-md:fixed max-md:right-4 max-md:top-[72px]"><div className="flex items-start justify-between border-b border-border p-4"><div><strong className="text-sm font-medium">Notifikasi</strong><p className="mt-1 text-xs text-muted-foreground">{notifications.length} pemberitahuan demo</p></div><button className="grid size-8 place-items-center rounded-control text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" aria-label="Tutup notifikasi" onClick={() => setNotificationsOpen(false)}><X size={16} /></button></div>{notifications.length ? <div className="divide-y divide-border">{notifications.map((item) => <button className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary" key={`${item.type}-${item.reference_id}`} onClick={() => openNotification(item.type, item.reference_id)}><span className={`mt-1 size-2 shrink-0 rounded-full ${item.severity === 'danger' ? 'bg-destructive' : item.severity === 'warning' ? 'bg-warning' : 'bg-primary'}`} /><span className="grid min-w-0 gap-1"><strong className="text-[13px] font-medium">{item.title}</strong><span className="text-xs leading-relaxed text-muted-foreground">{item.message}</span></span></button>)}</div> : <div className="p-6 text-center text-[13px] text-muted-foreground">Belum ada notifikasi.</div>}</div>}
        </div>
        <div className="relative" ref={profileRef}><button className={`flex items-center gap-2 rounded-control p-1 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${profileOpen ? ' bg-muted' : ''}`} aria-expanded={profileOpen} aria-haspopup="menu" aria-controls="profile-menu" onClick={() => { setProfileOpen((current) => !current); setNotificationsOpen(false) }}><span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{initials}</span><span className="hidden max-w-36 md:grid"><strong className="truncate text-sm font-medium">{name}</strong><small className="truncate text-xs text-muted-foreground">{user?.store_name ?? 'Toko Nusantara'}</small></span><ChevronDown className={`hidden text-muted-foreground transition-transform md:block${profileOpen ? ' rotate-180' : ''}`} size={15} /></button>
          {profileOpen && <div id="profile-menu" role="menu" className="absolute right-0 top-[calc(100%+8px)] z-30 w-64 rounded-control border border-border bg-card p-2 shadow-md"><div className="mb-1 flex items-center gap-3 border-b border-border p-2"><span className="grid size-10 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{initials}</span><div className="grid min-w-0"><strong className="truncate text-sm font-medium">{name}</strong><small className="truncate text-xs text-muted-foreground">{user?.store_name ?? 'Toko Nusantara'}</small></div></div><Link role="menuitem" className="flex min-h-10 items-center gap-2 rounded-control px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" to="/profile" onClick={() => setProfileOpen(false)}><UserRound size={16} />Profil Saya</Link><Link role="menuitem" className="flex min-h-10 items-center gap-2 rounded-control px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" to="/settings" onClick={() => setProfileOpen(false)}><Settings size={16} />Pengaturan Toko</Link><button role="menuitem" className="flex min-h-10 w-full items-center gap-2 rounded-control px-3 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" onClick={() => { setProfileOpen(false); setPasswordOpen(true) }}><UserRound size={16} />Ubah Password</button><button role="menuitem" className="flex min-h-10 w-full items-center gap-2 rounded-control px-3 text-left text-sm text-destructive hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-primary" onClick={() => { setProfileOpen(false); setLogoutConfirm(true) }}><LogOut size={16} />Keluar</button></div>}
        </div>
        <button className="grid size-10 place-items-center rounded-control text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary xl:hidden" aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen((current) => !current)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
    </div>{mobileOpen && <div id="mobile-navigation" className="absolute inset-x-0 top-[63px] z-20 max-h-[calc(100dvh-64px)] overflow-y-auto border-b border-border bg-card px-4 py-4 shadow-md md:top-[71px] md:px-6 xl:hidden"><AppNavigation onNavigate={() => setMobileOpen(false)} /></div>}</header>
    <ConfirmDialog open={logoutConfirm} onOpenChange={setLogoutConfirm} title="Keluar dari akun demo?" description="Sesi mock lokal akan dihapus dan aplikasi kembali ke halaman masuk." actions={<><button className="min-h-10 rounded-control border border-border px-4 text-sm hover:bg-muted" onClick={() => setLogoutConfirm(false)}>Batal</button><button className="min-h-10 rounded-control bg-destructive px-4 text-sm font-medium text-white hover:bg-destructive/90" onClick={doLogout}>Keluar</button></>} />
    <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
  </>
}
