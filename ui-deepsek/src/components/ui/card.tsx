import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CardProps {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
}

export function Card({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
}: CardProps) {
  const hasHeader = Boolean(title || description || action)

  return (
    <section
      className={cn(
        'rounded-card border border-border bg-card text-card-foreground shadow-sm',
        className,
      )}
    >
      {hasHeader ? (
        <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-base font-semibold leading-6 text-foreground">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-[13px] text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div
        className={cn(
          'p-5 sm:p-6',
          hasHeader && 'pt-0 sm:pt-0',
          contentClassName,
        )}
      >
        {children}
      </div>
    </section>
  )
}
