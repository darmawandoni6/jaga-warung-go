import { Skeleton } from '@/components/ui/skeleton'

export function CategoriesSkeleton() {
  return (
    <div
      className="rounded-card border border-border bg-card shadow-sm"
      aria-label="Memuat kategori"
      role="status"
    >
      <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="divide-y divide-border border-t border-border">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5"
          >
            <Skeleton className="h-4 w-40" />
            <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
            <Skeleton className="hidden h-4 w-28 md:block" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
