import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { buttonVariants } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-card border border-border bg-card shadow-sm">
        <EmptyState
          icon={Compass}
          title="Halaman tidak ditemukan"
          description="Rute yang Anda buka tidak tersedia. Periksa kembali alamat atau kembali ke dashboard."
          action={
            <Link to="/dashboard" className={buttonVariants()}>
              Kembali ke Dashboard
            </Link>
          }
        />
      </div>
    </div>
  )
}
