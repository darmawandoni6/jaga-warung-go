import { Skeleton } from '@/components/ui/skeleton'

interface OrdersSkeletonProps {
  variant: 'list' | 'detail' | 'pos'
}

export function OrdersSkeleton({ variant }: OrdersSkeletonProps) {
  if (variant === 'pos') {
    return (
      <div
        className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]"
        aria-label="Memuat halaman kasir"
        role="status"
      >
        <div className="rounded-card border border-border bg-card shadow-sm">
          <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-56" />
          </div>
          <div className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-9 w-full sm:flex-1" />
              <Skeleton className="h-9 w-full sm:w-[200px]" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }, (_, index) => (
                <div
                  key={index}
                  className="rounded-card border border-border bg-card p-3.5"
                >
                  <div className="flex gap-3">
                    <Skeleton className="h-14 w-14 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="mt-3 h-5 w-24 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-card border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="mt-5 space-y-4 border-t border-border pt-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="h-10 w-10 rounded-control" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-8 w-28" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2 border-t border-border pt-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'detail') {
    return (
      <div
        className="space-y-5"
        aria-label="Memuat detail order"
        role="status"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="rounded-card border border-border bg-card shadow-sm"
          >
            <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-64" />
            </div>
            <div className="space-y-3 p-5 pt-0 sm:p-6 sm:pt-0">
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="rounded-card border border-border bg-card shadow-sm"
      aria-label="Memuat daftar order"
      role="status"
    >
      <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="border-b border-border p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-9 w-full sm:max-w-sm" />
          <Skeleton className="h-9 w-full sm:ml-auto sm:w-[200px]" />
        </div>
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 px-4 py-4 sm:px-5"
          >
            <Skeleton className="h-4 w-24" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="hidden h-4 w-24 sm:block" />
            <Skeleton className="hidden h-6 w-24 rounded-full md:block" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}
