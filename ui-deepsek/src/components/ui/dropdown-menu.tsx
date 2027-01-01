import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import type { LucideIcon } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

export interface DropdownMenuItemDef {
  key: string
  label: string
  icon?: LucideIcon
  href?: string
  onSelect?: () => void
  destructive?: boolean
  disabled?: boolean
  separatorBefore?: boolean
}

interface DropdownMenuProps {
  trigger: ReactNode
  items: DropdownMenuItemDef[]
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  contentClassName?: string
}

export function DropdownMenu({
  trigger,
  items,
  align = 'end',
  sideOffset = 8,
  contentClassName,
}: DropdownMenuProps) {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>
        {trigger}
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
          className={cn(
            'dropdown-content z-50 min-w-52 overflow-hidden rounded-control border border-border bg-card p-1.5 shadow-lg',
            contentClassName,
          )}
        >
          {items.map((item) => {
            const Icon = item.icon
            const itemClassName = cn(
              'flex w-full cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm outline-none transition-colors data-[highlighted]:bg-muted',
              item.destructive
                ? 'text-destructive data-[highlighted]:bg-destructive/10'
                : 'text-foreground',
              item.disabled && 'pointer-events-none opacity-50',
            )

            const content = (
              <>
                {Icon ? (
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : null}
                <span>{item.label}</span>
              </>
            )

            return (
              <Fragment key={item.key}>
                {item.separatorBefore ? (
                  <DropdownMenuPrimitive.Separator className="-mx-1 my-1 h-px bg-border" />
                ) : null}
                {item.href ? (
                  <DropdownMenuPrimitive.Item
                    asChild
                    disabled={item.disabled}
                    className={itemClassName}
                  >
                    <Link to={item.href}>{content}</Link>
                  </DropdownMenuPrimitive.Item>
                ) : (
                  <DropdownMenuPrimitive.Item
                    disabled={item.disabled}
                    className={itemClassName}
                    onSelect={item.onSelect}
                  >
                    {content}
                  </DropdownMenuPrimitive.Item>
                )}
              </Fragment>
            )
          })}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  )
}
