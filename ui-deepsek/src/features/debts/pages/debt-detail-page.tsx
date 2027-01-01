import { ArrowLeft, HandCoins, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DebtPaymentDialog } from '@/features/debts/components/debt-payment-dialog'
import { DebtPaymentHistory } from '@/features/debts/components/debt-payment-history'
import { DebtsSkeleton } from '@/features/debts/components/debts-skeleton'
import { DebtSummaryCard } from '@/features/debts/components/debt-summary-card'
import { useDebtDetailPage } from '@/features/debts/hooks/use-debt-detail-page'
import type { DebtPaymentActionState } from '@/features/debts/types/debt-ui.types'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/format'
import type {
  DebtPaymentInput,
  DebtPaymentMutationResult,
} from '@/types/debt.types'

export function DebtDetailPage() {
  const { id = '' } = useParams()
  const { toast } = useToast()
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [paymentAction, setPaymentAction] =
    useState<DebtPaymentActionState | null>(null)

  const {
    data,
    isLoading,
    error,
    retry,
    createPayment,
    syncPayment,
    cancelPayment,
  } = useDebtDetailPage(id)

  const debt = data?.debt ?? null
  const payments = debt?.payments ?? []
  const pendingPayment =
    payments.find((payment) => payment.status === 'pending') ?? null

  const handleCreatePayment = async (
    input: DebtPaymentInput,
  ): Promise<DebtPaymentMutationResult> => {
    if (!debt) {
      return { ok: false, message: 'utang tidak ditemukan' }
    }
    return createPayment(debt.id, input)
  }

  const handleSyncPayment = async (paymentId: string) => {
    if (!debt || paymentAction) return
    setPaymentAction({ paymentId, action: 'sync' })
    try {
      const result = await syncPayment(debt.id, paymentId)
      if (!result.ok) {
        toast({
          title: 'Gagal memproses pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: 'Pembayaran QRIS berhasil disinkronkan',
        description:
          result.debt.status === 'paid'
            ? `Kasbon ${result.debt.customer_name} telah lunas.`
            : `Sisa kasbon ${formatCurrency(result.debt.remaining_amount)}.`,
        variant: 'success',
      })
    } finally {
      setPaymentAction(null)
    }
  }

  const handleCancelPayment = async (paymentId: string) => {
    if (!debt || paymentAction) return
    setPaymentAction({ paymentId, action: 'cancel' })
    try {
      const result = await cancelPayment(debt.id, paymentId)
      if (!result.ok) {
        toast({
          title: 'Gagal memproses pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      toast({
        title: 'Pembayaran berhasil dibatalkan',
        description: 'Kasbon tetap aktif dan dapat dibayar ulang.',
      })
    } finally {
      setPaymentAction(null)
    }
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Debt Detail"
        description={
          debt
            ? `Kasbon ${debt.customer_name}`
            : 'Detail kasbon dan riwayat pembayarannya.'
        }
        actions={
          <>
            <Link
              to="/debts"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Debts
            </Link>
            {debt && debt.status === 'active' && !pendingPayment ? (
              <Button size="sm" onClick={() => setPaymentDialogOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Payment
              </Button>
            ) : null}
          </>
        }
      />

      {isLoading ? <DebtsSkeleton variant="detail" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && !debt ? (
        <Card>
          <EmptyState
            icon={HandCoins}
            title="Kasbon tidak ditemukan"
            description="Kasbon dengan ID tersebut tidak ditemukan pada data dummy lokal."
            action={
              <Link
                to="/debts"
                className={buttonVariants({ size: 'sm' })}
              >
                Kembali ke Debts
              </Link>
            }
          />
        </Card>
      ) : null}

      {!isLoading && !error && debt ? (
        <div className="space-y-5">
          <DebtSummaryCard debt={debt} />
          <DebtPaymentHistory
            payments={payments}
            paymentAction={paymentAction}
            onSync={(paymentId) => void handleSyncPayment(paymentId)}
            onCancel={(paymentId) => void handleCancelPayment(paymentId)}
          />
        </div>
      ) : null}

      <DebtPaymentDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        debt={debt}
        onSubmit={handleCreatePayment}
      />
    </div>
  )
}
