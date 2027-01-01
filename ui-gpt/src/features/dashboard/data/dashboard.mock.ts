import type { DashboardSummary, RecentOrder } from '@/features/dashboard/types/dashboard.types'

export const dashboardMock: DashboardSummary = {
  period: { from: '2026-12-01', to: '2026-12-31' },
  summary: {
    total_sales: 28_450_000,
    total_transactions: 186,
    total_products_sold: 742,
    net_profit: 4_820_000,
    outstanding_debt_total: 1_275_000,
    outstanding_debt_count: 8,
  },
  sales_chart: [
    { date: '2026-12-01', total: 740_000 }, { date: '2026-12-03', total: 925_000 },
    { date: '2026-12-05', total: 680_000 }, { date: '2026-12-07', total: 1_120_000 },
    { date: '2026-12-09', total: 870_000 }, { date: '2026-12-11', total: 1_340_000 },
    { date: '2026-12-13', total: 1_080_000 }, { date: '2026-12-15', total: 1_520_000 },
    { date: '2026-12-17', total: 1_110_000 }, { date: '2026-12-19', total: 1_680_000 },
    { date: '2026-12-21', total: 1_350_000 }, { date: '2026-12-23', total: 1_890_000 },
    { date: '2026-12-25', total: 1_460_000 }, { date: '2026-12-27', total: 2_140_000 },
    { date: '2026-12-29', total: 1_780_000 }, { date: '2026-12-31', total: 2_320_000 },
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
  { id: 'ORD-2026-0186', customer_name: 'Pelanggan Umum', created_at: '2026-12-31T14:22:00Z', total: 286_000, status: 'paid' },
  { id: 'ORD-2026-0185', customer_name: 'Rina Amelia', created_at: '2026-12-31T13:48:00Z', total: 174_500, status: 'paid' },
  { id: 'ORD-2026-0184', customer_name: 'Pelanggan Umum', created_at: '2026-12-31T12:35:00Z', total: 92_000, status: 'pending_payment' },
  { id: 'ORD-2026-0183', customer_name: 'Budi Santoso', created_at: '2026-12-31T11:16:00Z', total: 345_000, status: 'paid' },
]
