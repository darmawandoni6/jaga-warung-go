import { Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppNavigation } from '@/components/layout/app-navigation/app-navigation'
import { NotificationMenu } from '@/components/layout/notification-menu/notification-menu'
import { ProfileMenu } from '@/components/layout/profile-menu/profile-menu'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="flex shrink-0 items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-primary-foreground shadow-sm">
            <Store className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight text-foreground">
            POSNova
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <AppNavigation />
        </div>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <NotificationMenu />
          <ProfileMenu />
        </div>
      </div>

      <div className="border-t border-border lg:hidden">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <AppNavigation mobile />
        </div>
      </div>
    </header>
  )
}
