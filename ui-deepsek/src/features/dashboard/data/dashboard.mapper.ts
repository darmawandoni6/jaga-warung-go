import type {
  DashboardSummaryResponse,
  DashboardViewData,
} from '@/features/dashboard/types/dashboard.types'
import { eachDateInRange } from '@/lib/date'

export function mapDashboardResponse(
  response: DashboardSummaryResponse,
): DashboardViewData {
  const totalByDate = new Map(
    response.sales_chart.map((point) => [point.date, point.total]),
  )

  const salesSeries = eachDateInRange(
    response.period.from,
    response.period.to,
  ).map((date) => ({
    date,
    total: totalByDate.get(date) ?? 0,
  }))

  return {
    period: response.period,
    summary: response.summary,
    sales_series: salesSeries,
    best_sellers: response.best_sellers,
    low_stock_products: response.low_stock_products,
  }
}
