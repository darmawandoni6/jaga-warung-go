import { Skeleton } from '@/components/ui/skeleton'

interface PaymentsSkeletonProps {
  variant: 'list' | 'detail'
}

export function PaymentsSkeleton({ variant }: PaymentsSkeletonProps) {
  if (variant === 'detail') {
    return (
      <div
        className="space-y-5"
        aria-label="Memuat detail pembayaran"
        role="status"
      >
        <div className="rounded-card border border-border bg-card shadow-sm">
          <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
            <div className="grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="rounded-card border border-border bg-card shadow-sm"
      aria-label="Memuat daftar pembayaran"
      role="status"
    >
      <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="border-b border-border p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-9 w-full sm:max-w-sm sm:flex-1" />
          <Skeleton className="h-9 w-full sm:w-[180px]" />
          <Skeleton className="h-9 w-full sm:w-[180px]" />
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
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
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
