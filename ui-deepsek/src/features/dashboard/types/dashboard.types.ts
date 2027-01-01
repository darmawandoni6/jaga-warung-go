export interface DashboardPeriod {
  from: string
  to: string
}

export interface DashboardSummary {
  total_sales: number
  total_transactions: number
  total_products_sold: number
  net_profit: number
  outstanding_debt_total: number
  outstanding_debt_count: number
}

export interface SalesChartPoint {
  date: string
  total: number
}

export interface BestSeller {
  product_id: string
  product_name: string
  category_name: string
  image_url: string
  quantity_sold: number
}

export interface LowStockProduct {
  product_id: string
  name: string
  stok: number
  stok_minimum: number
  satuan: string
}

export interface DashboardSummaryResponse {
  period: DashboardPeriod
  summary: DashboardSummary
  sales_chart: SalesChartPoint[]
  best_sellers: BestSeller[]
  low_stock_products: LowStockProduct[]
}

export interface DashboardViewData {
  period: DashboardPeriod
  summary: DashboardSummary
  sales_series: SalesChartPoint[]
  best_sellers: BestSeller[]
  low_stock_products: LowStockProduct[]
}
