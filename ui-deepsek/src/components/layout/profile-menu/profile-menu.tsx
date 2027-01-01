import { ChevronDown, KeyRound, LogOut, Settings, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog'
import { ChangePasswordDialog } from '@/components/layout/profile-menu/change-password-dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { getInitials } from '@/lib/text'

export function ProfileMenu() {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  if (!user) return null

  const handleLogout = () => {
    setLogoutOpen(false)
    logout()
    toast({
      title: 'Berhasil keluar',
      description: 'Sesi demo lokal telah dihapus.',
      variant: 'success',
    })
    navigate('/login', { replace: true })
  }

  return (
    <>
      <DropdownMenu
        trigger={
          <button
            type="button"
            aria-label={`Menu profil ${user.name}`}
            className="flex items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(user.name)}
            </span>
            <span className="hidden text-left leading-tight md:block">
              <span className="block text-[13px] font-medium text-foreground">
                {user.name}
              </span>
              <span className="block text-[11px] text-muted-foreground">
                {user.store_name}
              </span>
            </span>
            <ChevronDown
              className="hidden h-3.5 w-3.5 text-muted-foreground md:block"
              aria-hidden="true"
            />
          </button>
        }
        items={[
          { key: 'profile', label: 'My Profile', icon: UserRound, href: '/profile' },
          {
            key: 'settings',
            label: 'Store Settings',
            icon: Settings,
            href: '/settings',
          },
          {
            key: 'password',
            label: 'Change Password',
            icon: KeyRound,
            separatorBefore: true,
            onSelect: () => setChangePasswordOpen(true),
          },
          {
            key: 'logout',
            label: 'Logout',
            icon: LogOut,
            destructive: true,
            separatorBefore: true,
            onSelect: () => setLogoutOpen(true),
          },
        ]}
      />

      <ChangePasswordDialog
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
      />

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Keluar dari akun?"
        description="Sesi demo lokal akan dihapus dan Anda akan diarahkan ke halaman login."
        confirmLabel="Keluar"
        cancelLabel="Batal"
        destructive
        onConfirm={handleLogout}
      />
    </>
  )
}
