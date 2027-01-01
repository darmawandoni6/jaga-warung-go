import { useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, Settings, UserRound, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/auth-context";
import { AppNavigation } from "@/components/layout/app-navigation";

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const name = user?.name ?? "Andi Pratama";
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  function doLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="relative z-20 h-16 shrink-0 border-b border-border bg-card md:h-[72px]">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center gap-3 px-4 md:gap-6 md:px-8">
        <Link
          to="/dashboard"
          className="inline-flex shrink-0 items-center gap-2"
        >
          <span className="grid size-8 place-items-center rounded-control bg-primary">
            <span className="relative size-3 rounded border-2 border-white after:absolute after:-right-1 after:-top-1 after:size-1 after:rounded-full after:bg-white after:content-['']" />
          </span>
          <span className="text-lg font-semibold text-foreground">
            jaga<span className="text-primary">warung</span>
          </span>
        </Link>
        <div className="hidden min-w-0 flex-1 xl:block">
          <AppNavigation />
        </div>
        <div className="ml-auto flex items-center gap-1 md:gap-3">
          <div className="relative">
            <button
              className={`relative grid size-10 place-items-center rounded-control border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${notificationsOpen ? " bg-muted text-primary" : ""}`}
              aria-label="Notifikasi"
              aria-haspopup="dialog"
              aria-controls="notifications-popover"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
            >
              <Bell size={19} />
            </button>
            {notificationsOpen && (
              <div id="notifications-popover" role="dialog" aria-label="Notifikasi" className="absolute right-0 top-[calc(100%+8px)] z-30 max-h-[min(480px,calc(100dvh-88px))] w-[min(360px,calc(100vw-32px))] overflow-y-auto rounded-control border border-border bg-card shadow-md max-md:fixed max-md:right-4 max-md:top-[72px] max-md:max-h-[calc(100dvh-88px)]">
                <div className="flex items-start justify-between border-b border-border p-4">
                  <div className="grid gap-1">
                    <strong className="text-sm font-medium">Notifikasi</strong>
                    <small className="text-xs text-muted-foreground">Pemberitahuan terbaru</small>
                  </div>
                  <button
                    className="grid size-8 place-items-center rounded-control border-0 bg-transparent text-muted-foreground hover:bg-muted"
                    aria-label="Tutup notifikasi"
                    onClick={() => setNotificationsOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="grid justify-items-center gap-2 px-5 py-8 text-center">
                  <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground"><Bell size={18} /></span>
                  <strong className="text-sm font-medium text-foreground">Belum ada notifikasi</strong>
                  <p className="max-w-60 text-[13px] text-muted-foreground">Notifikasi akan muncul saat ada informasi stok, kasbon, atau pembayaran.</p>
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              className={`flex items-center gap-2 rounded-control border-0 bg-transparent p-1 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${profileOpen ? " bg-muted text-primary" : ""}`}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-controls="profile-menu"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {initials}
              </span>
              <span className="hidden max-w-36 grid md:block">
                <strong className="truncate text-sm font-medium">{name}</strong>
                <small className="truncate text-xs text-muted-foreground">{user?.store_name ?? "Toko Nusantara"}</small>
              </span>
              <ChevronDown className={`hidden text-muted-foreground transition-transform md:block${profileOpen ? " rotate-180" : ""}`} size={15} />
            </button>
            {profileOpen && (
              <div id="profile-menu" role="menu" className="absolute right-0 top-[calc(100%+8px)] z-30 w-64 rounded-control border border-border bg-card p-2 shadow-md">
                <div className="mb-1 flex min-w-0 items-center gap-3 border-b border-border p-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {initials}
                  </span>
                  <div className="grid min-w-0">
                    <strong className="truncate text-sm font-medium">{name}</strong>
                    <small className="truncate text-xs text-muted-foreground">{user?.store_name ?? "Toko Nusantara"}</small>
                  </div>
                </div>
                <Link role="menuitem" className="flex min-h-10 items-center gap-2 rounded-control px-3 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" to="/profile" onClick={() => setProfileOpen(false)}>
                  <UserRound size={16} /> Profil Saya
                </Link>
                <Link role="menuitem" className="flex min-h-10 items-center gap-2 rounded-control px-3 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary" to="/settings" onClick={() => setProfileOpen(false)}>
                  <Settings size={16} /> Pengaturan Toko
                </Link>
                <button
                  role="menuitem"
                  className="flex min-h-10 w-full items-center gap-2 rounded-control px-3 text-left text-sm text-destructive transition-colors hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => {
                    setProfileOpen(false);
                    setLogoutConfirm(true);
                  }}
                >
                  <LogOut size={16} /> Keluar
                </button>
              </div>
            )}
          </div>
          <button
            className="grid size-10 place-items-center rounded-control border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary xl:hidden"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div id="mobile-navigation" className="absolute inset-x-0 top-[63px] z-20 max-h-[calc(100dvh-64px)] overflow-y-auto border-b border-border bg-card px-4 py-4 shadow-md md:top-[71px] md:max-h-[calc(100dvh-72px)] md:px-6 xl:hidden">
          <AppNavigation />
        </div>
      )}
      {logoutConfirm && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLogoutConfirm(false);
          }}
        >
          <section
            className="w-full max-w-[400px] rounded-card border border-border bg-card p-6 shadow-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
          >
            <div className="grid size-10 place-items-center rounded-control bg-destructive/10 text-destructive">
              <LogOut size={20} />
            </div>
            <h2 className="my-4 text-lg font-semibold" id="logout-title">Keluar dari akun demo?</h2>
            <p className="text-[13px] text-muted-foreground">
              Sesi mock lokal akan dihapus dan aplikasi kembali ke halaman
              masuk.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
                onClick={() => setLogoutConfirm(false)}
              >
                Batal
              </button>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90"
                onClick={doLogout}
              >
                Keluar
              </button>
            </div>
          </section>
        </div>
      )}
    </header>
  );
}
