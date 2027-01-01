import { CreditCard, Clock, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { FormField } from '@/components/shared/form-field/form-field'
import { ProductThumbnail } from '@/components/shared/product-thumbnail/product-thumbnail'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { formatCurrency } from '@/lib/format'
import type { DiscountType } from '@/types/order.types'
import type { CartItem } from '@/features/orders/types/order-ui.types'

interface PosCartPanelProps {
  items: CartItem[]
  subtotal: number
  discountType: DiscountType
  onDiscountTypeChange: (value: DiscountType) => void
  discountValue: string
  onDiscountValueChange: (value: string) => void
  discountError: string | null
  discountAmount: number
  total: number
  locked: boolean
  hasPendingPayment: boolean
  onIncrease: (productId: string) => void
  onDecrease: (productId: string) => void
  onRemove: (productId: string) => void
  onCheckout: () => void
}

export function PosCartPanel({
  items,
  subtotal,
  discountType,
  onDiscountTypeChange,
  discountValue,
  onDiscountValueChange,
  discountError,
  discountAmount,
  total,
  locked,
  hasPendingPayment,
  onIncrease,
  onDecrease,
  onRemove,
  onCheckout,
}: PosCartPanelProps) {
  const hasUnavailableItem = items.some(
    (item) => !item.aktif || item.stok <= 0 || item.jumlah > item.stok,
  )
  const checkoutDisabled = hasPendingPayment
    ? false
    : items.length === 0 || Boolean(discountError) || hasUnavailableItem

  return (
    <Card
      title="Keranjang"
      description={
        items.length > 0
          ? `${items.length} produk dipilih`
          : 'Belum ada produk dipilih'
      }
      action={
        items.length > 0 ? (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {items.reduce((sum, item) => sum + item.jumlah, 0)} item
          </span>
        ) : null
      }
      contentClassName="flex flex-col gap-4"
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-control border border-dashed border-border px-4 py-8 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-foreground">
            Keranjang kosong
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Pilih produk di sebelah kiri untuk mulai transaksi.
          </p>
        </div>
      ) : (
        <div className="max-h-[380px] divide-y divide-border overflow-y-auto pr-1">
          {items.map((item) => {
            const unavailable =
              !item.aktif || item.stok <= 0 || item.jumlah > item.stok
            return (
              <div key={item.product_id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <ProductThumbnail
                    src={item.image_url}
                    alt={item.name}
                    className="h-10 w-10"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                        {item.name}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus ${item.name} dari keranjang`}
                        title="Hapus item"
                        className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                        disabled={locked}
                        onClick={() => onRemove(item.product_id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(item.harga_jual)}
                      {item.satuan ? ` / ${item.satuan}` : ''}
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-control border border-border bg-card">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="h-8 w-8 rounded-r-none"
                          disabled={locked || item.jumlah <= 1}
                          onClick={() => onDecrease(item.product_id)}
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <span className="min-w-8 px-1 text-center text-sm font-medium tabular-nums text-foreground">
                          {item.jumlah}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="h-8 w-8 rounded-l-none"
                          disabled={
                            locked ||
                            !item.aktif ||
                            item.jumlah >= item.stok
                          }
                          onClick={() => onIncrease(item.product_id)}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-foreground">
                        {formatCurrency(item.harga_jual * item.jumlah)}
                      </p>
                    </div>

                    {unavailable ? (
                      <p className="mt-1.5 text-xs text-destructive">
                        {!item.aktif
                          ? 'Produk tidak aktif'
                          : item.stok <= 0
                            ? 'Stok produk habis'
                            : `Stok tersedia hanya ${item.stok} ${item.satuan}`}
                      </p>
                    ) : item.jumlah >= item.stok ? (
                      <p className="mt-1.5 text-xs text-warning">
                        Maks. stok tercapai
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="space-y-3 border-t border-border pt-4">
        <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-2">
          <FormField label="Tipe Diskon" htmlFor="pos-discount-type">
            <Select
              id="pos-discount-type"
              value={discountType}
              disabled={locked}
              onChange={(event) =>
                onDiscountTypeChange(event.target.value as DiscountType)
              }
              className="h-9 bg-card"
            >
              <option value="nominal">Nominal</option>
              <option value="percent">Persen</option>
            </Select>
          </FormField>
          <FormField
            label="Nilai Diskon"
            htmlFor="pos-discount-value"
            error={discountError ?? undefined}
          >
            <Input
              id="pos-discount-value"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="0"
              value={discountValue}
              disabled={locked}
              aria-invalid={Boolean(discountError)}
              onChange={(event) => onDiscountValueChange(event.target.value)}
              className="h-9"
            />
          </FormField>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex items-center justify-between text-[13px] text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums text-foreground">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[13px] text-muted-foreground">
            <span>Diskon</span>
            <span className="tabular-nums text-foreground">
              {discountAmount > 0
                ? `-${formatCurrency(discountAmount)}`
                : formatCurrency(0)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-border pt-2.5 text-base font-semibold text-foreground">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
        </div>

        {locked ? (
          <div className="flex gap-2 rounded-control border border-warning/20 bg-warning/10 p-3 text-[13px] text-warning">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Order menunggu pembayaran. Selesaikan atau batalkan pembayaran
              sebelum mengubah keranjang.
            </p>
          </div>
        ) : null}

        <Button
          size="lg"
          className="w-full"
          disabled={checkoutDisabled}
          onClick={onCheckout}
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          {hasPendingPayment ? 'Lanjutkan Pembayaran' : 'Checkout'}
        </Button>
      </div>
    </Card>
  )
}
