import { Store } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { LoginForm } from '@/features/auth/components/login-form'
import { useAuth } from '@/features/auth/hooks/use-auth'

export function LoginPage() {
  const { user } = useAuth()

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-card bg-primary text-primary-foreground shadow-sm">
            <Store className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-lg font-semibold tracking-tight text-foreground">
            POSNova
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Kelola penjualan, pembayaran, dan stok toko dalam satu tempat.
          </p>
        </div>

        <div className="rounded-card border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Masuk ke akun
            </h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Gunakan nomor telepon dan password akun toko Anda.
            </p>
          </div>
          <LoginForm />
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Prototipe UI dengan data dummy lokal. Tidak terhubung ke backend.
        </p>
      </div>
    </main>
  )
}
