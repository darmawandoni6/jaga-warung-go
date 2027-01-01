import type { LucideIcon } from 'lucide-react'

interface StatCardProps { title: string; value: string; caption: string; icon: LucideIcon; tone: 'blue' | 'amber' | 'green' }

export function StatCard({ title, value, caption, icon: Icon, tone }: StatCardProps) {
  const toneClass = tone === 'green' ? 'bg-success/10 text-success' : tone === 'amber' ? 'bg-warning/10 text-warning' : 'bg-primary/10 text-primary'
  return <article className="flex min-h-40 flex-col items-start rounded-card border border-border bg-card p-5 transition-shadow hover:shadow-sm sm:p-6"><div className={`mb-4 grid size-10 place-items-center rounded-control ${toneClass}`}><Icon size={19} strokeWidth={1.8} /></div><span className="text-sm font-medium text-muted-foreground">{title}</span><strong className="mt-1 text-[28px] font-semibold leading-tight tabular-nums">{value}</strong><span className="mt-1 text-xs text-muted-foreground">{caption}</span></article>
}
