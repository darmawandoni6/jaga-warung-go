import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Skeleton } from '@/components/ui/skeleton'
import { StoreSettingsFormCard } from '@/features/users/components/store-settings-form-card'
import { useStoreSettingsPage } from '@/features/users/hooks/use-store-settings-page'

export function StoreSettingsPage() {
  const { profile, isLoading, error, retry, saveStoreSettings } =
    useStoreSettingsPage()

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Store Settings"
        description="Atur identitas toko yang digunakan di aplikasi."
      />

      {isLoading && !profile ? (
        <div
          className="rounded-card border border-border bg-card shadow-sm"
          aria-label="Memuat pengaturan toko"
          role="status"
        >
          <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
            <div className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)]">
              <Skeleton className="h-28 w-28 rounded-control" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && !profile ? (
        <ErrorState
          description="Data toko demo tidak ditemukan."
          onRetry={retry}
        />
      ) : null}

      {!isLoading && !error && profile ? (
        <StoreSettingsFormCard
          profile={profile}
          onSubmit={saveStoreSettings}
        />
      ) : null}
    </div>
  )
}
