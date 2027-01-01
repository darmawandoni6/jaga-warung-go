import { zodResolver } from '@hookform/resolvers/zod'
import { Banknote, Loader2, QrCode } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/shared/form-field/form-field'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  PaymentActionPanel,
  type PaymentAction,
} from '@/components/shared/payment-action-panel/payment-action-panel'
import {
  createCheckoutFormSchema,
  type CheckoutFormValues,
} from '@/features/orders/schemas/checkout-form.schema'
import type {
  CartItem,
  CheckoutSubmitResult,
} from '@/features/orders/types/order-ui.types'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import type { PaymentRecord } from '@/types/order.types'

interface CheckoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CartItem[]
  total: number
  initialCustomerName: string
  initialCustomerPhone: string
  payment: PaymentRecord | null
  paymentLoading: PaymentAction | null
  onSubmit: (values: CheckoutFormValues) => Promise<CheckoutSubmitResult>
  onCompletePayment: () => void
  onSyncPayment: () => void
  onCancelPayment: () => void
}

function getDefaultValues(
  customerName: string,
  customerPhone: string,
): CheckoutFormValues {
  return {
    customer_name: customerName,
    customer_phone: customerPhone,
    metode: 'cash',
    cash_amount: '',
  }
}

export function CheckoutDialog({
  open,
  onOpenChange,
  items,
  total,
  initialCustomerName,
  initialCustomerPhone,
  payment,
  paymentLoading,
  onSubmit,
  onCompletePayment,
  onSyncPayment,
  onCancelPayment,
}: CheckoutDialogProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const schema = useMemo(() => createCheckoutFormSchema(total), [total])

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(
      initialCustomerName,
      initialCustomerPhone,
    ),
  })

  useEffect(() => {
    if (!open || payment) return
    reset(getDefaultValues(initialCustomerName, initialCustomerPhone))
    setFormError(null)
  }, [open, payment, initialCustomerName, initialCustomerPhone, reset])

  const metode = watch('metode')
  const cashAmount = watch('cash_amount')
  const cashValue = /^\d+$/.test(cashAmount.trim())
    ? Number(cashAmount.trim())
    : null
  const change = cashValue !== null ? cashValue - total : null

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const result = await onSubmit(values)
    if (!result.ok) setFormError(result.message)
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && (isSubmitting || Boolean(paymentLoading))) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={payment ? 'Status Pembayaran' : 'Checkout'}
      description={
        payment
          ? 'Selesaikan atau batalkan pembayaran order dummy lokal.'
          : 'Ringkasan order dan pilihan pembayaran.'
      }
      className="max-w-xl"
      footer={
        payment ? (
          <Button
            variant="outline"
            disabled={Boolean(paymentLoading)}
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
        ) : (
          <>
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" form="checkout-form" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              {isSubmitting ? 'Memproses...' : 'Buat Pembayaran'}
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        <div className="rounded-control border border-border bg-muted/30 p-3.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Ringkasan Order
          </p>
          <ul className="mt-2.5 max-h-36 space-y-1.5 overflow-y-auto pr-1">
            {items.map((item) => (
              <li
                key={item.product_id}
                className="flex items-start justify-between gap-3 text-[13px]"
              >
                <span className="text-foreground">
                  {item.jumlah}x {item.name}
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {formatCurrency(item.harga_jual * item.jumlah)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5 text-sm font-semibold text-foreground">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
        </div>

        {payment ? (
          <PaymentActionPanel
            payment={payment}
            loadingAction={paymentLoading}
            onComplete={onCompletePayment}
            onSync={onSyncPayment}
            onCancel={onCancelPayment}
          />
        ) : (
          <form
            id="checkout-form"
            onSubmit={submit}
            className="space-y-4"
            noValidate
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Nama Pelanggan"
                htmlFor="checkout-customer-name"
                error={errors.customer_name?.message}
                hint="Opsional"
              >
                <Input
                  id="checkout-customer-name"
                  placeholder="Contoh: Budi"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.customer_name)}
                  {...register('customer_name')}
                />
              </FormField>
              <FormField
                label="Telepon Pelanggan"
                htmlFor="checkout-customer-phone"
                error={errors.customer_phone?.message}
                hint="Opsional"
              >
                <Input
                  id="checkout-customer-phone"
                  placeholder="08xxxxxxxxxx"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.customer_phone)}
                  {...register('customer_phone')}
                />
              </FormField>
            </div>

            <div className="space-y-1.5">
              <p className="text-[13px] font-medium leading-none text-foreground">
                Metode Pembayaran{' '}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </p>
              <div
                role="radiogroup"
                aria-label="Metode pembayaran"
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
              {errors.metode?.message ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.metode.message}
                </p>
              ) : null}
            </div>

            {metode === 'cash' ? (
              <div className="space-y-3">
                <FormField
                  label="Nominal Tunai"
                  htmlFor="checkout-cash-amount"
                  required
                  error={errors.cash_amount?.message}
                  hint="Display saja untuk menghitung kembalian; tidak dikirim ke payment."
                >
                  <Input
                    id="checkout-cash-amount"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step="1"
                    placeholder={`Minimal ${formatCurrency(total)}`}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.cash_amount)}
                    {...register('cash_amount')}
                  />
                </FormField>
                <div className="rounded-control border border-border bg-muted/30 px-3.5 py-2.5 text-[13px]">
                  {cashValue === null ? (
                    <p className="text-muted-foreground">
                      Masukkan nominal tunai untuk melihat kembalian.
                    </p>
                  ) : change !== null && change >= 0 ? (
                    <p className="text-foreground">
                      Kembalian:{' '}
                      <strong className="font-semibold tabular-nums text-success">
                        {formatCurrency(change)}
                      </strong>
                    </p>
                  ) : (
                    <p className="text-destructive">
                      Uang kurang:{' '}
                      <strong className="font-semibold tabular-nums">
                        {formatCurrency(Math.abs(change ?? 0))}
                      </strong>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  'rounded-control border px-3.5 py-3 text-[13px]',
                  Number.isInteger(total)
                    ? 'border-border bg-muted/30 text-muted-foreground'
                    : 'border-destructive/20 bg-destructive/10 text-destructive',
                )}
              >
                {Number.isInteger(total)
                  ? 'QR code, masa berlaku, dan status pembayaran akan dibuat setelah tombol Buat Pembayaran diklik.'
                  : `Total ${formatCurrency(total)} belum bilangan bulat. Sesuaikan diskon agar QRIS dapat dibuat.`}
              </div>
            )}

            {formError ? (
              <p
                role="alert"
                className="rounded-control border border-destructive/20 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
              >
                {formError}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </Dialog>
  )
}
