import type { LucideIcon } from 'lucide-react'

export function EmptyState({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return <div className="flex min-h-32 flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground"><span className="grid size-10 place-items-center rounded-control bg-muted"><Icon size={19} /></span><strong className="text-sm font-medium text-foreground">{title}</strong><p className="text-[13px]">{description}</p></div>
}
