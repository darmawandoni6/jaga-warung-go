import type { ReactNode } from 'react'
import { AppHeader } from '@/components/layout/app-header'

export function AppLayout({ children }: { children: ReactNode }) {
  return <div className="app-shell"><AppHeader /><main className="main-content">{children}</main><footer className="app-footer"><span>© 2026 JagaWarung</span><span>Kelola toko lebih mudah</span></footer></div>
}
