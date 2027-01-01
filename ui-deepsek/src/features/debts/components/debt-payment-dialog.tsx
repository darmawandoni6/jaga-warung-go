import { zodResolver } from '@hookform/resolvers/zod'
import { Banknote, Loader2, QrCode } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  createDebtPaymentFormSchema,
  type DebtPaymentFormValues,
} from '@/features/debts/schemas/debt-payment-form.schema'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import type {
  DebtPaymentInput,
  DebtPaymentMutationResult,
  DebtRecord,
} from '@/types/debt.types'

interface DebtPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  debt: DebtRecord | null
  onSubmit: (
    input: DebtPaymentInput,
  ) => Promise<DebtPaymentMutationResult>
}

const defaultValues: DebtPaymentFormValues = {
  amount: '',
  metode: 'cash',
}

export function DebtPaymentDialog({
  open,
  onOpenChange,
  debt,
  onSubmit,
}: DebtPaymentDialogProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const maxAmount = debt?.remaining_amount ?? 0
  const schema = useMemo(
    () => createDebtPaymentFormSchema(maxAmount),
    [maxAmount],
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DebtPaymentFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const metode = watch('metode')

  useEffect(() => {
    if (open) {
      reset(defaultValues)
      setFormError(null)
    }
  }, [open, debt?.id, reset])

  const submit = handleSubmit(async (values) => {
    if (!debt) return
    setFormError(null)
    const input: DebtPaymentInput = {
      amount: Number(values.amount),
      metode: values.metode,
    }
    const result = await onSubmit(input)
    if (!result.ok) {
      if (result.field) {
        setError(result.field, { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    if (input.metode === 'cash') {
      toast({
        title: 'Pembayaran tunai berhasil dicatat',
        description:
          result.debt.status === 'paid'
            ? `Kasbon ${result.debt.customer_name} telah lunas.`
            : `Sisa kasbon ${formatCurrency(result.debt.remaining_amount)}.`,
        variant: 'success',
      })
    } else {
      toast({
        title: 'Pembayaran QRIS dibuat',
        description:
          'Pembayaran berstatus pending. Gunakan QRIS lalu sinkronkan statusnya.',
      })
    }
    reset(defaultValues)
    onOpenChange(false)
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSubmitting) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog
      open={open && Boolean(debt)}
      onOpenChange={handleOpenChange}
      title="Create Payment"
      description={
        debt
          ? `Catat pembayaran kasbon ${debt.customer_name}.`
          : 'Catat pembayaran kasbon.'
      }
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit" form="debt-payment-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            {isSubmitting
              ? 'Memproses...'
              : metode === 'cash'
                ? 'Catat Pembayaran'
                : 'Buat Pembayaran QRIS'}
          </Button>
        </>
      }
    >
      {debt ? (
        <form
          id="debt-payment-form"
          onSubmit={submit}
          className="space-y-4"
          noValidate
        >
          <div className="rounded-control border border-border bg-muted/30 p-3.5 text-[13px]">
            <div className="flex items-center justify-between gap-3 text-muted-foreground">
              <span>Pelanggan</span>
              <span className="font-medium text-foreground">
                {debt.customer_name}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3 text-muted-foreground">
              <span>Sisa Kasbon</span>
              <span className="font-semibold tabular-nums text-foreground">
                {formatCurrency(debt.remaining_amount)}
              </span>
            </div>
          </div>

          <FormField
            label="Payment Amount"
            htmlFor="debt-payment-amount"
            required
            error={errors.amount?.message}
            hint={`Maksimal ${formatCurrency(debt.remaining_amount)}`}
          >
            <Input
              id="debt-payment-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="Contoh: 50000"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.amount)}
              {...register('amount')}
            />
          </FormField>

          <div className="space-y-1.5">
            <p className="text-[13px] font-medium leading-none text-foreground">
              Metode Pembayaran{' '}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </p>
            <div
              role="radiogroup"
              aria-label="Metode pembayaran kasbon"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                role="radio"
                aria-checked={metode === 'cash'}
                disabled={isSubmitting}
                onClick={() =>
                  setValue('metode', 'cash', { shouldValidate: true })
                }
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-control border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  metode === 'cash'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Banknote className="h-4 w-4" aria-hidden="true" />
                Cash
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={metode === 'qris'}
                disabled={isSubmitting}
                onClick={() =>
                  setValue('metode', 'qris', { shouldValidate: true })
                }
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-control border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  metode === 'qris'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                QRIS
              </button>
            </div>
          </div>

          <p className="rounded-control border border-border bg-muted/30 px-3 py-2 text-[13px] text-muted-foreground">
            {metode === 'cash'
              ? 'Pembayaran tunai langsung tercatat lunas dan mengurangi sisa kasbon.'
              : 'Pembayaran QRIS berstatus pending, wajib nominal bulat, dan sisa kasbon baru berkurang setelah status disinkronkan.'}
          </p>

          {formError ? (
            <p
              role="alert"
              className="rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
            >
              {formError}
            </p>
          ) : null}
        </form>
      ) : null}
    </Dialog>
  )
}
