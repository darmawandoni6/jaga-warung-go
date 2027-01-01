import type { ReactNode } from 'react'
import { AppHeader } from '@/components/layout/app-header'

export function AppLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen flex flex-col"><AppHeader /><main className="mx-auto w-full max-w-[1440px] flex-1 p-8">{children}</main><footer className="mx-auto flex w-full max-w-[1440px] justify-between px-8 pb-6 pt-4 text-xs text-muted-foreground"><span>© 2026 JagaWarung</span><span>Kelola toko lebih mudah</span></footer></div>
}
