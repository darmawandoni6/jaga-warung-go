import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/page-header/page-header'

export function InventoryAdjustmentsHeader() {
  return (
    <PageHeader
      title="Stock Adjustments"
      description="Buat penyesuaian stok masuk atau keluar dan lihat riwayatnya."
      actions={
        <Link
          to="/inventory"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
          })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Inventory
        </Link>
      }
    />
  )
}
