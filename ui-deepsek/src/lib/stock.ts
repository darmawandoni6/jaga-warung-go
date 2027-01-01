export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export function getStockStatus(stok: number, stokMinimum: number): StockStatus {
  if (stok <= 0) return 'out_of_stock'
  if (stok <= stokMinimum) return 'low_stock'
  return 'in_stock'
}
