import { buildMockDashboardSummary } from '@/features/dashboard/data/dashboard.mock'
import type { DashboardSummaryResponse } from '@/features/dashboard/types/dashboard.types'

interface DashboardSummaryParams {
  from: string
  to: string
}

// Future integration point: replace this mock with the API data source.
export async function getDashboardSummaryMock({
  from,
  to,
}: DashboardSummaryParams): Promise<DashboardSummaryResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 320))
  return buildMockDashboardSummary(from, to)
}
