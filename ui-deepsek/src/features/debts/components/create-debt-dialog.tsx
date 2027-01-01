import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  createDebtFormSchema,
  type CreateDebtFormValues,
} from '@/features/debts/schemas/create-debt-form.schema'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/format'
import type { DebtInput, DebtMutationResult } from '@/types/debt.types'

interface CreateDebtDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: DebtInput) => Promise<DebtMutationResult>
}

const defaultValues: CreateDebtFormValues = {
  customer_name: '',
  customer_phone: '',
  amount: '',
  due_date: '',
  reason: '',
}

export function CreateDebtDialog({
  open,
  onOpenChange,
  onSubmit,
}: CreateDebtDialogProps) {
  const { toast } = useToast()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateDebtFormValues>({
    resolver: zodResolver(createDebtFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (open) {
      reset(defaultValues)
      setFormError(null)
    }
  }, [open, reset])

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const amount = Number(values.amount)
    const result = await onSubmit({
      customer_name: values.customer_name.trim(),
      customer_phone: values.customer_phone.trim(),
      amount,
      due_date: values.due_date.trim(),
      reason: values.reason.trim() || null,
    })

    if (!result.ok) {
      if (result.field) {
        setError(result.field, { type: 'server', message: result.message })
      } else {
        setFormError(result.message)
      }
      return
    }

    toast({
      title: 'Kasbon berhasil dibuat',
      description: `${values.customer_name.trim()} • ${formatCurrency(amount)}`,
      variant: 'success',
    })
    reset(defaultValues)
    onOpenChange(false)
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSubmitting) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Create Debt"
      description="Tambahkan kasbon pelanggan ke data dummy lokal."
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit" form="create-debt-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            {isSubmitting ? 'Menyimpan...' : 'Create Debt'}
          </Button>
        </>
      }
    >
      <form
        id="create-debt-form"
        onSubmit={submit}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Customer Name"
            htmlFor="debt-customer-name"
            required
            error={errors.customer_name?.message}
          >
            <Input
              id="debt-customer-name"
              placeholder="Contoh: Budi"
              maxLength={200}
              aria-invalid={Boolean(errors.customer_name)}
              {...register('customer_name')}
            />
          </FormField>

          <FormField
            label="Customer Phone"
            htmlFor="debt-customer-phone"
            required
            error={errors.customer_phone?.message}
          >
            <Input
              id="debt-customer-phone"
              placeholder="08xxxxxxxxxx"
              maxLength={20}
              aria-invalid={Boolean(errors.customer_phone)}
              {...register('customer_phone')}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Amount"
            htmlFor="debt-amount"
            required
            error={errors.amount?.message}
          >
            <Input
              id="debt-amount"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="Contoh: 50000"
              aria-invalid={Boolean(errors.amount)}
              {...register('amount')}
            />
          </FormField>

          <FormField
            label="Due Date"
            htmlFor="debt-due-date"
            required
            error={errors.due_date?.message}
            hint="Format YYYY-MM-DD"
          >
            <Input
              id="debt-due-date"
              type="date"
              aria-invalid={Boolean(errors.due_date)}
              {...register('due_date')}
            />
          </FormField>
        </div>

        <FormField
          label="Reason"
          htmlFor="debt-reason"
          error={errors.reason?.message}
          hint="Opsional, maksimal 255 karakter."
        >
          <Input
            id="debt-reason"
            placeholder="Contoh: Beli rokok"
            maxLength={255}
            aria-invalid={Boolean(errors.reason)}
            {...register('reason')}
          />
        </FormField>

        {formError ? (
          <p
            role="alert"
            className="rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
          >
            {formError}
          </p>
        ) : null}
      </form>
    </Dialog>
  )
}
