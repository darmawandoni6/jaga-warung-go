import { eachDateInRange } from '@/lib/date'
import type {
  BestSeller,
  DashboardSummaryResponse,
  LowStockProduct,
  SalesChartPoint,
} from '@/features/dashboard/types/dashboard.types'

const bestSellerSeeds: Array<Omit<BestSeller, 'quantity_sold'> & { base_quantity: number }> = [
  {
    product_id: 'a1b2c3d4-0001-4000-8000-000000000001',
    product_name: 'Beras Premium 5kg',
    category_name: 'Sembako',
    image_url:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=160&q=80',
    base_quantity: 32,
  },
  {
    product_id: 'a1b2c3d4-0004-4000-8000-000000000004',
    product_name: 'Minyak Goreng 2L',
    category_name: 'Sembako',
    image_url:
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=160&q=80',
    base_quantity: 27,
  },
  {
    product_id: 'a1b2c3d4-0005-4000-8000-000000000005',
    product_name: 'Gula Pasir 1kg',
    category_name: 'Sembako',
    image_url:
      'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=160&q=80',
    base_quantity: 23,
  },
  {
    product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
    product_name: 'Kopi Bubuk 200g',
    category_name: 'Minuman',
    image_url:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=160&q=80',
    base_quantity: 19,
  },
  {
    product_id: 'a1b2c3d4-0002-4000-8000-000000000002',
    product_name: 'Indomie Goreng',
    category_name: 'Makanan Instan',
    image_url:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=160&q=80',
    base_quantity: 16,
  },
]

const lowStockProducts: LowStockProduct[] = [
  {
    product_id: 'a1b2c3d4-0001-4000-8000-000000000001',
    name: 'Beras Premium 5kg',
    stok: 4,
    stok_minimum: 10,
    satuan: 'karung',
  },
  {
    product_id: 'a1b2c3d4-0002-4000-8000-000000000002',
    name: 'Indomie Goreng',
    stok: 12,
    stok_minimum: 24,
    satuan: 'dus',
  },
  {
    product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
    name: 'Kopi Bubuk 200g',
    stok: 5,
    stok_minimum: 8,
    satuan: 'bungkus',
  },
]

function hashDate(value: string) {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (Math.imul(hash, 31) + value.charCodeAt(index)) >>> 0
  }
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x7feb352d)
  hash ^= hash >>> 15
  hash = Math.imul(hash, 0x846ca68b)
  hash ^= hash >>> 16
  return hash >>> 0
}

interface DailySales {
  total: number
  transactions: number
  productsSold: number
  netProfit: number
}

function buildDailySales(date: string): DailySales {
  const hash = hashDate(date)
  const total = Math.round((1_350_000 + (hash % 1_100_000)) / 500) * 500
  const transactions = 5 + (hash % 9)
  const productsSold = transactions * 2 + (hash % 5)
  const profitRate = 0.23 + ((hash >>> 5) % 5) / 100
  const netProfit = Math.round((total * profitRate) / 100) * 100

  return { total, transactions, productsSold, netProfit }
}

export function buildMockDashboardSummary(
  from: string,
  to: string,
): DashboardSummaryResponse {
  const dates = eachDateInRange(from, to)
  const salesChart: SalesChartPoint[] = []
  let totalSales = 0
  let totalTransactions = 0
  let totalProductsSold = 0
  let netProfit = 0

  for (const date of dates) {
    const day = buildDailySales(date)
    salesChart.push({ date, total: day.total })
    totalSales += day.total
    totalTransactions += day.transactions
    totalProductsSold += day.productsSold
    netProfit += day.netProfit
  }

  const days = Math.max(dates.length, 1)
  const bestSellers: BestSeller[] = bestSellerSeeds.map(
    ({ base_quantity, ...seed }) => ({
      ...seed,
      quantity_sold: Math.max(1, Math.round((base_quantity * (days + 1)) / 7)),
    }),
  )

  return {
    period: { from, to },
    summary: {
      total_sales: totalSales,
      total_transactions: totalTransactions,
      total_products_sold: totalProductsSold,
      net_profit: netProfit,
      outstanding_debt_total: 385000,
      outstanding_debt_count: 3,
    },
    sales_chart: salesChart,
    best_sellers: bestSellers,
    low_stock_products: lowStockProducts,
  }
}
