import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Skeleton } from '@/components/ui/skeleton'
import { ProfileFormCard } from '@/features/users/components/profile-form-card'
import { useProfilePage } from '@/features/users/hooks/use-profile-page'

export function ProfilePage() {
  const { profile, isLoading, error, retry, saveProfile } = useProfilePage()

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="My Profile"
        description="Lihat dan perbarui informasi profil pengguna."
      />

      {isLoading && !profile ? (
        <div
          className="rounded-card border border-border bg-card shadow-sm"
          aria-label="Memuat profil pengguna"
          role="status"
        >
          <div className="space-y-2 p-5 pb-4 sm:p-6 sm:pb-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-52" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </div>
      ) : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && !profile ? (
        <ErrorState
          description="Profil pengguna demo tidak ditemukan."
          onRetry={retry}
        />
      ) : null}

      {!isLoading && !error && profile ? (
        <ProfileFormCard profile={profile} onSubmit={saveProfile} />
      ) : null}
    </div>
  )
}
