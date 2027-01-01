import { useId } from 'react'
import { formatCurrency, formatShortDate } from '@/lib/format'

interface SalesChartProps { data: { date: string; total: number }[] }

export function SalesChart({ data }: SalesChartProps) {
  const gradientId = useId().replaceAll(':', '')
  if (data.length === 0) return <div className="grid h-60 place-items-center text-[13px] text-muted-foreground" role="status">Belum ada penjualan pada periode ini.</div>
  const width = 760
  const height = 226
  const padding = { top: 12, right: 12, bottom: 34, left: 8 }
  const values = data.map((point) => point.total)
  const max = Math.max(...values) * 1.16
  const min = Math.min(0, ...values)
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom
  const coords = data.map((point, index) => ({
    x: padding.left + (data.length === 1 ? plotWidth / 2 : (index / (data.length - 1)) * plotWidth),
    y: padding.top + plotHeight - ((point.total - min) / ((max - min) || 1)) * plotHeight,
    ...point,
  }))
  const path = coords.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ')
  const area = `${path} L ${coords.at(-1)?.x ?? width} ${height - padding.bottom} L ${coords[0].x} ${height - padding.bottom} Z`
  const gridValues = [0, 1, 2, 3]

  return <div className="relative mt-4 h-56 pl-14 sm:h-[272px] sm:pl-16"><div className="absolute bottom-9 left-0 top-3 flex flex-col justify-between overflow-hidden text-[10px] text-muted-foreground sm:text-xs">{gridValues.map((step) => <span className="max-w-12 truncate" key={step}>{formatCurrency(Math.round((max * (3 - step)) / 3)).replace(',00', '')}</span>)}</div><svg className="block size-full overflow-visible" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik penjualan harian"><defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity=".18" /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" /></linearGradient></defs>{gridValues.map((step) => { const y = padding.top + (step / 3) * plotHeight; return <line key={step} x1={padding.left} y1={y} x2={width - padding.right} y2={y} className="stroke-border" /> })}<path d={area} fill={`url(#${gradientId})`} /><path d={path} fill="none" className="stroke-primary stroke-2 stroke-linecap-round stroke-linejoin-round" />{coords.map((point) => <circle key={point.date} cx={point.x} cy={point.y} r="3.5" className="fill-card stroke-primary stroke-2"><title>{formatShortDate(point.date)} · {formatCurrency(point.total)}</title></circle>)}{coords.filter((_, index) => index % Math.ceil(coords.length / 6) === 0 || index === coords.length - 1).map((point) => <text key={`label-${point.date}`} x={point.x} y={height - 8} textAnchor="middle" className="fill-muted-foreground text-xs">{formatShortDate(point.date)}</text>)}</svg></div>
}
