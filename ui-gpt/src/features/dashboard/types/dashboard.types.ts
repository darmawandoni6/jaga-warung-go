export interface DashboardSummary {
  period: { from: string; to: string }
  summary: {
    total_sales: number
    total_transactions: number
    total_products_sold: number
    net_profit: number
    outstanding_debt_total: number
    outstanding_debt_count: number
  }
  sales_chart: { date: string; total: number }[]
  best_sellers: {
    product_id: string
    product_name: string
    category_name: string
    image_url: string
    quantity_sold: number
  }[]
  low_stock_products: {
    product_id: string
    name: string
    stok: number
    stok_minimum: number
    satuan: string
  }[]
}

export interface RecentOrder {
  id: string
  customer_name: string
  created_at: string
  total: number
  status: 'draft' | 'pending_payment' | 'paid'
}
