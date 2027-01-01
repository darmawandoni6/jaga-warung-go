import { CalendarDays, Eye, EyeOff, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

interface DashboardHeaderProps {
  from: string
  to: string
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  visible: boolean
  onVisibilityChange: (visible: boolean) => void
}

export function DashboardHeader({ from, to, onFromChange, onToChange, visible, onVisibilityChange }: DashboardHeaderProps) {
  return <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6"><div><span className="text-xs font-medium tracking-wide text-muted-foreground">RINGKASAN TOKO</span><h1 className="mt-1 text-[28px] font-semibold leading-tight">Dashboard</h1><p className="mt-2 text-[13px] text-muted-foreground">Ringkasan performa tokomu untuk pantauan lebih mudah.</p></div><div className="flex flex-wrap items-center gap-2"><div className="flex min-h-10 min-w-0 items-center gap-2 rounded-control border border-border bg-card px-3 text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"><CalendarDays className="shrink-0" size={17} /><input className="min-w-0 border-0 bg-transparent text-xs text-foreground outline-none sm:text-[13px]" aria-label="Tanggal mulai" type="date" value={from} max={to} onChange={(event) => onFromChange(event.target.value)} /><span className="text-[13px]">—</span><input className="min-w-0 border-0 bg-transparent text-xs text-foreground outline-none sm:text-[13px]" aria-label="Tanggal akhir" type="date" value={to} min={from} onChange={(event) => onToChange(event.target.value)} /></div><button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control px-3 text-[13px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary" aria-pressed={!visible} onClick={() => onVisibilityChange(!visible)}>{visible ? <EyeOff size={16} /> : <Eye size={16} />}{visible ? 'Sembunyikan nilai' : 'Tampilkan nilai'}</button><Link className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" to="/orders/new"><Plus size={17} />Pesanan Baru</Link></div></div>
}
