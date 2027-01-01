import { CalendarDays, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

interface PageHeaderProps { from: string; to: string; onFromChange: (value: string) => void; onToChange: (value: string) => void }

export function PageHeader({ from, to, onFromChange, onToChange }: PageHeaderProps) {
  return <div className="dashboard-heading"><div><span className="page-eyebrow">RINGKASAN TOKO</span><h1>Dashboard</h1><p>Ringkasan performa tokomu untuk pantauan lebih mudah.</p></div><div className="heading-actions"><div className="date-range-control"><CalendarDays size={17} /><input aria-label="Tanggal mulai" type="date" value={from} max={to} onChange={(event) => onFromChange(event.target.value)} /><span className="date-separator">—</span><input aria-label="Tanggal akhir" type="date" value={to} min={from} onChange={(event) => onToChange(event.target.value)} /></div><Link className="button primary new-order-button" to="/orders/new"><Plus size={17} /> Pesanan Baru</Link></div></div>
}
