import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ErrorState } from '@/components/shared/error-state/error-state'
import { FormField } from '@/components/shared/form-field/form-field'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { AdjustmentForm } from '@/features/inventory/components/adjustment-form'
import { AdjustmentHistoryTable } from '@/features/inventory/components/adjustment-history-table'
import { AdjustmentsSkeleton } from '@/features/inventory/components/adjustments-skeleton'
import { InventoryAdjustmentsHeader } from '@/features/inventory/components/inventory-adjustments-header'
import { useInventoryAdjustmentsPage } from '@/features/inventory/hooks/use-inventory-adjustments-page'
import type { AdjustmentStockInput } from '@/types/inventory.types'

const PAGE_SIZE = 10

export function InventoryAdjustmentsPage() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [formInitialProductId, setFormInitialProductId] = useState(
    () => searchParams.get('product_id') ?? '',
  )
  const [historyFilter, setHistoryFilter] = useState(
    () => searchParams.get('product_id') ?? '',
  )
  const [page, setPage] = useState(1)

  const { data, isLoading, error, retry, saveAdjustment } =
    useInventoryAdjustmentsPage({
      product_id: historyFilter || undefined,
      page,
      per_page: PAGE_SIZE,
    })

  useEffect(() => {
    if (!data || isLoading) return
    const maxPage = Math.max(data.response.total_page, 1)
    if (page > maxPage) setPage(maxPage)
  }, [data, isLoading, page])

  useEffect(() => {
    if (!location.hash || !data || isLoading) return
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash, data, isLoading])

  const handleHistoryFilterChange = (value: string) => {
    setHistoryFilter(value)
    setPage(1)
    const nextParams = new URLSearchParams(searchParams)
    if (value) nextParams.set('product_id', value)
    else nextParams.delete('product_id')
    setSearchParams(nextParams, { replace: true })
  }

  const handleSaved = (input: AdjustmentStockInput) => {
    setFormInitialProductId('')
    if (historyFilter && historyFilter !== input.product_id) {
      handleHistoryFilterChange(input.product_id)
      return
    }
    setPage(1)
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <InventoryAdjustmentsHeader />

      {isLoading ? <AdjustmentsSkeleton /> : null}

      {!isLoading && error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : null}

      {!isLoading && !error && data ? (
        <div className="space-y-5">
          <Card
            title="Buat Adjustment"
            description="Penyesuaian stok akan langsung memperbarui data produk dummy lokal."
          >
            <AdjustmentForm
              products={data.products}
              initialProductId={formInitialProductId}
              onSubmit={saveAdjustment}
              onSaved={handleSaved}
            />
          </Card>

          <div id="riwayat" className="scroll-mt-24">
            <Card
              title="Adjustment History"
              description={`${data.response.total} riwayat ditemukan`}
              contentClassName="p-0 sm:p-0"
            >
              <div className="border-b border-border p-4 sm:p-5">
                <div className="max-w-sm">
                  <FormField
                    label="Filter Product"
                    htmlFor="history-product-filter"
                  >
                    <Select
                      id="history-product-filter"
                      value={historyFilter}
                      onChange={(event) =>
                        handleHistoryFilterChange(event.target.value)
                      }
                      className="h-9 bg-card"
                    >
                      <option value="">All Products</option>
                      {data.products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>
              </div>
              <AdjustmentHistoryTable
                response={data.response}
                products={data.products}
                onPageChange={setPage}
              />
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  )
}
