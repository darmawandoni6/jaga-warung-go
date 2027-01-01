import { Skeleton } from '@/components/ui/skeleton'

export function AdjustmentsSkeleton() {
  return (
    <div className="space-y-5" aria-label="Memuat penyesuaian stok" role="status">
      <div className="rounded-card border border-border bg-card shadow-sm">
        <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
          <Skeleton className="h-10 w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
          <div className="flex justify-end">
            <Skeleton className="h-10 w-40" />
          </div>
        </div>
      </div>
      <div className="rounded-card border border-border bg-card shadow-sm">
        <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="divide-y divide-border border-t border-border">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 px-4 py-4 sm:px-5"
            >
              <Skeleton className="h-4 w-28" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="hidden h-4 w-24 sm:block" />
              <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
