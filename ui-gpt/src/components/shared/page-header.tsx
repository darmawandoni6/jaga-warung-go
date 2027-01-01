import type { ReactNode } from 'react'

export function PageHeader({ title, description, action, eyebrow }: { title: string; description: string; action: ReactNode; eyebrow?: string }) {
  return <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6"><div>{eyebrow && <span className="text-xs font-medium tracking-wide text-muted-foreground">{eyebrow}</span>}<h1 className="mt-1 text-[28px] font-semibold leading-tight">{title}</h1><p className="mt-2 text-[13px] text-muted-foreground">{description}</p></div>{action}</div>
}
