import { Skeleton } from '@/components/ui/skeleton'

export function ProductsSkeleton() {
  return (
    <div className="space-y-5" aria-label="Memuat produk" role="status">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="rounded-card border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-7 w-16" />
              </div>
              <Skeleton className="h-10 w-10 rounded-control" />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-card border border-border bg-card shadow-sm">
        <div className="space-y-2 p-5 pb-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row">
            <Skeleton className="h-9 w-full lg:max-w-sm" />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:ml-auto">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-9 w-full sm:w-[140px]" />
              ))}
            </div>
          </div>
          <Skeleton className="h-9 w-36" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 px-4 py-4 sm:px-5"
            >
              <Skeleton className="h-11 w-11 rounded-control" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="hidden h-4 w-24 sm:block" />
              <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
