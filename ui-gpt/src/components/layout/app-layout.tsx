import type { ReactNode } from 'react'
import { AppHeader } from '@/components/layout/app-header'

export function AppLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col bg-background"><AppHeader /><main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main><footer className="mx-auto flex w-full max-w-[1440px] justify-between px-4 pb-6 pt-4 text-xs text-muted-foreground sm:px-6 lg:px-8"><span>© {new Date().getFullYear()} JagaWarung</span><span>Kelola toko lebih mudah</span></footer></div>
}
