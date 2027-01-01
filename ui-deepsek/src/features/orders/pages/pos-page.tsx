import { AlertTriangle, ReceiptText } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { PageHeader } from '@/components/shared/page-header/page-header'
import { SearchInput } from '@/components/shared/search-input/search-input'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { CheckoutDialog } from '@/features/orders/components/checkout-dialog'
import { OrdersSkeleton } from '@/features/orders/components/orders-skeleton'
import { PosCartPanel } from '@/features/orders/components/pos-cart-panel'
import { PosProductGrid } from '@/features/orders/components/pos-product-grid'
import { usePosPage } from '@/features/orders/hooks/use-pos-page'
import type { CheckoutFormValues } from '@/features/orders/schemas/checkout-form.schema'
import type {
  CartItem,
  CheckoutSubmitResult,
} from '@/features/orders/types/order-ui.types'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/format'
import { formatOrderReference } from '@/lib/order-status'
import { calculateDiscountAmount } from '@/lib/order-store'
import type {
  DiscountType,
  OrderInput,
  PaymentRecord,
} from '@/types/order.types'
import type { PaymentAction } from '@/components/shared/payment-action-panel/payment-action-panel'
import type { ProductRecord } from '@/types/catalog.types'

export function PosPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [searchParams] = useSearchParams()
  const editOrderId = searchParams.get('edit') ?? undefined

  const {
    data,
    isLoading,
    error,
    retry,
    createOrder,
    updateOrder,
    createPayment,
    completePayment,
    syncPayment,
    cancelPayment,
  } = usePosPage(editOrderId)

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [discountType, setDiscountType] = useState<DiscountType>('nominal')
  const [discountValue, setDiscountValue] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null)
  const [activePayment, setActivePayment] = useState<PaymentRecord | null>(null)
  const [paymentAction, setPaymentAction] = useState<PaymentAction | null>(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const initializedKeyRef = useRef<string | null>(null)

  useEffect(() => {
    if (!data) return
    const key = editOrderId ?? '__new__'
    if (initializedKeyRef.current === key) return
    initializedKeyRef.current = key

    const order = data.editingOrder
    if (editOrderId && order && order.status === 'draft') {
      setCurrentOrderId(order.id)
      setCustomerName(order.customer_name ?? '')
      setCustomerPhone(order.customer_phone ?? '')
      setDiscountType(order.discount_type)
      setDiscountValue(
        order.discount_value > 0 ? String(order.discount_value) : '',
      )
      setCart(
        order.items.map((item) => {
          const product = data.products.find(
            (entry) => entry.id === item.product_id,
          )
          if (product) {
            return {
              product_id: product.id,
              name: product.name,
              image_url: product.image_url,
              harga_jual: product.harga_jual,
              stok: product.stok,
              satuan: product.satuan,
              aktif: product.aktif,
              jumlah: item.jumlah,
            }
          }
          return {
            product_id: item.product_id,
            name: item.product_name,
            image_url: '',
            harga_jual: item.harga_satuan,
            stok: 0,
            satuan: '',
            aktif: false,
            jumlah: item.jumlah,
          }
        }),
      )
      setActivePayment(null)
      setCheckoutOpen(false)
      return
    }

    if (!editOrderId) {
      setCurrentOrderId(null)
      setCustomerName('')
      setCustomerPhone('')
      setDiscountType('nominal')
      setDiscountValue('')
      setCart([])
      setActivePayment(null)
      setCheckoutOpen(false)
    }
  }, [data, editOrderId])

  const products = data?.products ?? []
  const categories = data?.categories ?? []

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.barcode.toLowerCase().includes(term)
      const matchesCategory =
        !categoryId || product.category_id === categoryId
      return matchesSearch && matchesCategory
    })
  }, [products, search, categoryId])

  const cartQuantities = useMemo(() => {
    const quantities: Record<string, number> = {}
    for (const item of cart) quantities[item.product_id] = item.jumlah
    return quantities
  }, [cart])

  const subtotal = useMemo(
    () =>
      Math.round(
        cart.reduce(
          (sum, item) => sum + item.harga_jual * item.jumlah,
          0,
        ) * 100,
      ) / 100,
    [cart],
  )

  const parsedDiscount =
    discountValue.trim() === '' ? 0 : Number(discountValue)
  const discountNumberValid =
    Number.isFinite(parsedDiscount) && parsedDiscount >= 0
  const discountAmount = discountNumberValid
    ? calculateDiscountAmount(subtotal, discountType, parsedDiscount)
    : 0

  let discountError: string | null = null
  if (cart.length > 0) {
    if (!discountNumberValid) {
      discountError = 'Diskon harus berupa angka >= 0'
    } else if (discountType === 'percent' && parsedDiscount > 100) {
      discountError = 'Diskon persen maksimal 100'
    } else if (discountType === 'nominal' && parsedDiscount > subtotal) {
      discountError = 'Diskon melebihi subtotal order'
    } else if (
      Math.round((subtotal - discountAmount) * 100) / 100 <= 0
    ) {
      discountError = 'Total order harus lebih besar dari 0'
    }
  }

  const total = discountNumberValid
    ? Math.max(
        0,
        Math.round((subtotal - discountAmount) * 100) / 100,
      )
    : subtotal

  const hasPendingPayment = activePayment?.status === 'pending'
  const locked = hasPendingPayment
  const editInvalid =
    Boolean(editOrderId) &&
    !isLoading &&
    !error &&
    (!data?.editingOrder || data.editingOrder.status !== 'draft')

  const handleAddProduct = (product: ProductRecord) => {
    if (locked) return
    if (!product.aktif || product.stok <= 0) return
    const existing = cart.find((item) => item.product_id === product.id)
    if (existing) {
      if (existing.jumlah >= product.stok) {
        toast({
          title: 'Stok tidak mencukupi',
          description: `Stok ${product.name} tinggal ${product.stok} ${product.satuan}.`,
          variant: 'destructive',
        })
        return
      }
      setCart((current) =>
        current.map((item) =>
          item.product_id === product.id
            ? { ...item, jumlah: item.jumlah + 1 }
            : item,
        ),
      )
      return
    }
    setCart((current) => [
      ...current,
      {
        product_id: product.id,
        name: product.name,
        image_url: product.image_url,
        harga_jual: product.harga_jual,
        stok: product.stok,
        satuan: product.satuan,
        aktif: product.aktif,
        jumlah: 1,
      },
    ])
  }

  const handleIncrease = (productId: string) => {
    if (locked) return
    setCart((current) =>
      current.map((item) => {
        if (item.product_id !== productId) return item
        if (!item.aktif || item.jumlah >= item.stok) return item
        return { ...item, jumlah: item.jumlah + 1 }
      }),
    )
  }

  const handleDecrease = (productId: string) => {
    if (locked) return
    setCart((current) =>
      current.map((item) =>
        item.product_id === productId && item.jumlah > 1
          ? { ...item, jumlah: item.jumlah - 1 }
          : item,
      ),
    )
  }

  const handleRemove = (productId: string) => {
    if (locked) return
    setCart((current) =>
      current.filter((item) => item.product_id !== productId),
    )
  }

  const handleCheckoutSubmit = async (
    values: CheckoutFormValues,
  ): Promise<CheckoutSubmitResult> => {
    if (discountError) return { ok: false, message: discountError }
    if (cart.length === 0) {
      return { ok: false, message: 'keranjang masih kosong' }
    }

    const input: OrderInput = {
      customer_name: values.customer_name.trim() || null,
      customer_phone: values.customer_phone.trim() || null,
      discount_type: discountType,
      discount_value:
        discountValue.trim() === '' ? 0 : Number(discountValue),
      items: cart.map((item) => ({
        product_id: item.product_id,
        jumlah: item.jumlah,
      })),
    }

    let orderId = currentOrderId
    if (orderId) {
      const orderResult = await updateOrder(orderId, input)
      if (!orderResult.ok) {
        return { ok: false, message: orderResult.message }
      }
    } else {
      const orderResult = await createOrder(input)
      if (!orderResult.ok) {
        return { ok: false, message: orderResult.message }
      }
      orderId = orderResult.order.id
      setCurrentOrderId(orderId)
    }

    if (!orderId) return { ok: false, message: 'order tidak ditemukan' }

    const paymentResult = await createPayment(orderId, {
      metode: values.metode,
    })
    if (!paymentResult.ok) {
      return { ok: false, message: paymentResult.message }
    }

    setCustomerName(values.customer_name.trim())
    setCustomerPhone(values.customer_phone.trim())
    setActivePayment(paymentResult.payment)
    return { ok: true }
  }

  const finishPaidPayment = (
    orderTotal: number,
    orderId: string,
    title: string,
  ) => {
    setActivePayment(null)
    setCheckoutOpen(false)
    setCart([])
    setDiscountType('nominal')
    setDiscountValue('')
    setCustomerName('')
    setCustomerPhone('')
    setCurrentOrderId(null)
    toast({
      title,
      description: `Pembayaran order ${formatOrderReference(orderId)} sebesar ${formatCurrency(orderTotal)} berhasil diterima.`,
      variant: 'success',
    })
    if (editOrderId) {
      initializedKeyRef.current = '__new__'
      navigate('/orders/new', { replace: true })
    }
  }

  const handleCompletePayment = async () => {
    if (!activePayment || paymentAction) return
    setPaymentAction('complete')
    try {
      const result = await completePayment(activePayment.id)
      if (!result.ok) {
        toast({
          title: 'Gagal menyelesaikan pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      finishPaidPayment(
        result.order.total,
        result.order.id,
        'Pembayaran tunai berhasil diselesaikan',
      )
    } finally {
      setPaymentAction(null)
    }
  }

  const handleSyncPayment = async () => {
    if (!activePayment || paymentAction) return
    setPaymentAction('sync')
    try {
      const result = await syncPayment(activePayment.id)
      if (!result.ok) {
        toast({
          title: 'Gagal menyinkronkan pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      finishPaidPayment(
        result.order.total,
        result.order.id,
        'Pembayaran QRIS berhasil diselesaikan',
      )
    } finally {
      setPaymentAction(null)
    }
  }

  const handleCancelPayment = async () => {
    if (!activePayment || paymentAction) return
    setPaymentAction('cancel')
    try {
      const result = await cancelPayment(activePayment.id)
      if (!result.ok) {
        toast({
          title: 'Gagal membatalkan pembayaran',
          description: result.message,
          variant: 'destructive',
        })
        return
      }
      setActivePayment(null)
      toast({
        title: 'Pembayaran dibatalkan',
        description:
          'Order kembali berstatus draft. Keranjang tetap tersimpan untuk pembayaran ulang.',
      })
    } finally {
      setPaymentAction(null)
    }
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="POS / Kasir"
        description="Pilih produk, atur keranjang, dan proses pembayaran dummy lokal."
        actions={
          <Link
            to="/orders"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
            Riwayat Order
          </Link>
        }
      />

      {isLoading ? <OrdersSkeleton variant="pos" /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && editInvalid ? (
        <Card>
          <EmptyState
            icon={AlertTriangle}
            title="Order tidak dapat diedit"
            description="Order tidak ditemukan atau statusnya bukan draft. Hanya order draft yang dapat diubah."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  to="/orders/new"
                  className={buttonVariants({ size: 'sm' })}
                >
                  Order Baru
                </Link>
                <Link
                  to="/orders"
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'sm',
                  })}
                >
                  Kembali ke Orders
                </Link>
              </div>
            }
          />
        </Card>
      ) : null}

      {!isLoading && !error && data && !editInvalid ? (
        <>
          {editOrderId && data.editingOrder ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-primary/20 bg-primary/5 px-4 py-3 text-[13px] text-primary">
              <span>
                Mengedit draft {formatOrderReference(data.editingOrder.id)}.
                Perubahan disimpan saat pembayaran dibuat.
              </span>
              <Link
                to={`/orders/${data.editingOrder.id}`}
                className="font-medium underline underline-offset-4"
              >
                Lihat Detail
              </Link>
            </div>
          ) : null}

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
            <Card
              title="Pilih Produk"
              description={`${filteredProducts.length} dari ${products.length} produk ditampilkan`}
              contentClassName="space-y-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  ariaLabel="Cari produk POS"
                  placeholder="Cari nama atau barcode..."
                  className="sm:flex-1"
                />
                <Select
                  aria-label="Filter kategori POS"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="h-9 bg-card sm:w-[200px]"
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </div>
              <PosProductGrid
                products={filteredProducts}
                cartQuantities={cartQuantities}
                disabled={locked}
                onAdd={handleAddProduct}
              />
            </Card>

            <aside className="xl:sticky xl:top-24 xl:self-start">
              <PosCartPanel
                items={cart}
                subtotal={subtotal}
                discountType={discountType}
                onDiscountTypeChange={setDiscountType}
                discountValue={discountValue}
                onDiscountValueChange={setDiscountValue}
                discountError={discountError}
                discountAmount={discountAmount}
                total={total}
                locked={locked}
                hasPendingPayment={hasPendingPayment}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                onRemove={handleRemove}
                onCheckout={() => setCheckoutOpen(true)}
              />
            </aside>
          </div>
        </>
      ) : null}

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        items={cart}
        total={total}
        initialCustomerName={customerName}
        initialCustomerPhone={customerPhone}
        payment={activePayment}
        paymentLoading={paymentAction}
        onSubmit={handleCheckoutSubmit}
        onCompletePayment={() => void handleCompletePayment()}
        onSyncPayment={() => void handleSyncPayment()}
        onCancelPayment={() => void handleCancelPayment()}
      />
    </div>
  )
}
