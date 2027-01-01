import type { DashboardSummary, RecentOrder } from '@/features/dashboard/types/dashboard.types'

export const dashboardMock: DashboardSummary = {
  period: { from: '2027-01-01', to: '2027-01-01' },
  summary: {
    total_sales: 28_450_000,
    total_transactions: 186,
    total_products_sold: 742,
    net_profit: 4_820_000,
    outstanding_debt_total: 1_275_000,
    outstanding_debt_count: 8,
  },
  sales_chart: [
    { date: '2027-01-01', total: 1_240_000 }, { date: '2027-01-02', total: 1_580_000 },
    { date: '2027-01-03', total: 1_120_000 }, { date: '2027-01-04', total: 1_870_000 },
    { date: '2027-01-05', total: 1_460_000 }, { date: '2027-01-06', total: 1_920_000 },
    { date: '2027-01-07', total: 1_680_000 }, { date: '2027-01-08', total: 2_140_000 },
    { date: '2027-01-09', total: 1_730_000 }, { date: '2027-01-10', total: 2_320_000 },
  ],
  best_sellers: [
    { product_id: 'prd-001', product_name: 'Beras Premium 5 kg', category_name: 'Sembako', image_url: '', quantity_sold: 128 },
    { product_id: 'prd-002', product_name: 'Minyak Goreng 2 L', category_name: 'Sembako', image_url: '', quantity_sold: 96 },
    { product_id: 'prd-003', product_name: 'Gula Pasir 1 kg', category_name: 'Sembako', image_url: '', quantity_sold: 84 },
    { product_id: 'prd-004', product_name: 'Kopi Kapal Api 165 g', category_name: 'Minuman', image_url: '', quantity_sold: 71 },
    { product_id: 'prd-005', product_name: 'Mi Instan Goreng', category_name: 'Makanan', image_url: '', quantity_sold: 63 },
  ],
  low_stock_products: [
    { product_id: 'prd-006', name: 'Susu UHT Cokelat 1 L', stok: 3, stok_minimum: 10, satuan: 'pcs' },
    { product_id: 'prd-007', name: 'Teh Celup 25 kantong', stok: 4, stok_minimum: 12, satuan: 'kotak' },
    { product_id: 'prd-008', name: 'Tepung Terigu 1 kg', stok: 5, stok_minimum: 10, satuan: 'pcs' },
  ],
}

export const recentOrdersMock: RecentOrder[] = [
  { id: 'ORD-2027-0010', customer_name: 'Pelanggan Umum', created_at: '2027-01-10T14:22:00Z', total: 286_000, status: 'paid' },
  { id: 'ORD-2027-0009', customer_name: 'Rina Amelia', created_at: '2027-01-10T13:48:00Z', total: 174_500, status: 'paid' },
  { id: 'ORD-2027-0008', customer_name: 'Pelanggan Umum', created_at: '2027-01-10T12:35:00Z', total: 92_000, status: 'pending_payment' },
  { id: 'ORD-2027-0007', customer_name: 'Budi Santoso', created_at: '2027-01-09T11:16:00Z', total: 345_000, status: 'paid' },
]

function defaultPeriod() {
  const today = new Date()
  const from = new Date(today.getFullYear(), today.getMonth(), 1)
  const toInput = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return { from: toInput(from), to: toInput(today) }
}

const currentPeriod = defaultPeriod()
dashboardMock.period = currentPeriod
dashboardMock.sales_chart = dashboardMock.sales_chart.map((point, index) => ({ ...point, date: `${currentPeriod.from.slice(0, 7)}-${String(index + 1).padStart(2, '0')}` }))
recentOrdersMock.forEach((order, index) => { order.created_at = `${currentPeriod.to}T${String(14 - index).padStart(2, '0')}:22:00Z` })

export function getDashboardSummary(from: string, to: string): DashboardSummary {
  const sales_chart = dashboardMock.sales_chart.filter(({ date }) => date >= from && date <= to)
  const scale = sales_chart.reduce((total, point) => total + point.total, 0) / dashboardMock.sales_chart.reduce((total, point) => total + point.total, 0)
  const factor = Math.min(1, scale)
  return {
    ...dashboardMock,
    period: { from, to },
    summary: {
      ...dashboardMock.summary,
      total_sales: Math.round(dashboardMock.summary.total_sales * factor),
      total_transactions: Math.round(dashboardMock.summary.total_transactions * factor),
      total_products_sold: Math.round(dashboardMock.summary.total_products_sold * factor),
      net_profit: Math.round(dashboardMock.summary.net_profit * factor),
    },
    sales_chart,
    best_sellers: factor ? dashboardMock.best_sellers : [],
  }
}
