import { ChartColumn } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import type { SalesChartPoint } from '@/features/dashboard/types/dashboard.types'
import { formatShortDate } from '@/lib/format'

interface SalesChartProps {
  data: SalesChartPoint[]
}

const WIDTH = 720
const HEIGHT = 260
const PADDING_LEFT = 56
const PADDING_RIGHT = 10
const PADDING_TOP = 14
const PADDING_BOTTOM = 32
const PLOT_WIDTH = WIDTH - PADDING_LEFT - PADDING_RIGHT
const PLOT_HEIGHT = HEIGHT - PADDING_TOP - PADDING_BOTTOM
const BASELINE = PADDING_TOP + PLOT_HEIGHT

function formatCompactCurrency(value: number) {
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    })} jt`
  }
  if (value >= 1_000) {
    return `Rp ${Math.round(value / 1_000)} rb`
  }
  return `Rp ${value}`
}

function xPosition(index: number, count: number) {
  if (count <= 1) return PADDING_LEFT + PLOT_WIDTH / 2
  return PADDING_LEFT + (index / (count - 1)) * PLOT_WIDTH
}

function yPosition(value: number, maxValue: number) {
  return PADDING_TOP + (1 - value / maxValue) * PLOT_HEIGHT
}

function getLabelIndexes(count: number) {
  if (count <= 6) return Array.from({ length: count }, (_, index) => index)
  const indexes = new Set<number>()
  for (let step = 0; step < 6; step += 1) {
    indexes.add(Math.round((step * (count - 1)) / 5))
  }
  return [...indexes]
}

export function SalesChart({ data }: SalesChartProps) {
  const maxValue = Math.max(...data.map((point) => point.total), 0)

  if (data.length === 0 || maxValue <= 0) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="Belum ada penjualan"
        description="Tidak ada data penjualan pada periode yang dipilih."
      />
    )
  }

  const points = data.map((point, index) => ({
    ...point,
    x: xPosition(index, data.length),
    y: yPosition(point.total, maxValue),
  }))
  const labelIndexes = getLabelIndexes(data.length)
  const yTicks = [0, 1 / 3, 2 / 3, 1]
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(' ')
  const areaPath =
    points.length > 1
      ? `M ${points[0].x} ${BASELINE} L ${points
          .map((point) => `${point.x} ${point.y}`)
          .join(' L ')} L ${points[points.length - 1].x} ${BASELINE} Z`
      : ''

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Grafik total penjualan harian pada periode terpilih"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <linearGradient id="sales-area-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((ratio) => {
          const value = maxValue * ratio
          const y = yPosition(value, maxValue)
          return (
            <g key={ratio}>
              <line
                x1={PADDING_LEFT}
                x2={WIDTH - PADDING_RIGHT}
                y1={y}
                y2={y}
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray={ratio === 0 ? undefined : '4 5'}
              />
              <text
                x={PADDING_LEFT - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--muted-foreground)"
              >
                {formatCompactCurrency(value)}
              </text>
            </g>
          )
        })}

        {points.length > 1 ? (
          <>
            <path d={areaPath} fill="url(#sales-area-gradient)" />
            <polyline
              points={linePoints}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <line
            x1={points[0].x}
            x2={points[0].x}
            y1={BASELINE}
            y2={points[0].y}
            stroke="var(--primary)"
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.45"
          />
        )}

        {points.length <= 14
          ? points.map((point) => (
              <circle
                key={point.date}
                cx={point.x}
                cy={point.y}
                r="3.5"
                fill="var(--card)"
                stroke="var(--primary)"
                strokeWidth="2"
              >
                <title>
                  {formatShortDate(point.date)}:{' '}
                  {formatCompactCurrency(point.total)}
                </title>
              </circle>
            ))
          : null}

        {points.length > 14 ? (
          <circle
            cx={points[points.length - 1].x}
            cy={points[points.length - 1].y}
            r="4"
            fill="var(--primary)"
          >
            <title>
              {formatShortDate(points[points.length - 1].date)}:{' '}
              {formatCompactCurrency(points[points.length - 1].total)}
            </title>
          </circle>
        ) : null}

        {labelIndexes.map((index) => {
          const point = points[index]
          const anchor =
            data.length <= 1
              ? 'middle'
              : index === 0
                ? 'start'
                : index === data.length - 1
                  ? 'end'
                  : 'middle'
          return (
            <text
              key={point.date}
              x={point.x}
              y={HEIGHT - 8}
              textAnchor={anchor}
              fontSize="11"
              fill="var(--muted-foreground)"
            >
              {formatShortDate(point.date)}
            </text>
          )
        })}
      </svg>
    </div>
  )
}
