import type { LucideIcon } from 'lucide-react'

interface StatCardProps { title: string; value: string; caption: string; icon: LucideIcon; tone: 'blue' | 'violet' | 'amber' | 'green' }

export function StatCard({ title, value, caption, icon: Icon, tone }: StatCardProps) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></div><span className="stat-title">{title}</span><strong className="stat-value tabular">{value}</strong><span className="stat-caption">{caption}</span></article>
}
