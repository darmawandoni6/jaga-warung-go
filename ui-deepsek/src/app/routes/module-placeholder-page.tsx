import { Construction } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { PageHeader } from '@/components/shared/page-header/page-header'

interface ModulePlaceholderPageProps {
  title: string
  description: string
  emptyTitle?: string
  emptyDescription?: string
}

export function ModulePlaceholderPage({
  title,
  description,
  emptyTitle = 'Belum diimplementasikan',
  emptyDescription = 'Halaman ini baru berupa placeholder pada tahap fondasi dan dashboard. Modul akan dikerjakan pada tahap berikutnya.',
}: ModulePlaceholderPageProps) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="mt-5 rounded-card border border-border bg-card shadow-sm">
        <EmptyState
          icon={Construction}
          title={emptyTitle}
          description={emptyDescription}
        />
      </div>
    </div>
  )
}
