import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

export function ConfirmDialog({ open, onOpenChange, title, description, children, actions }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string; children?: ReactNode; actions?: ReactNode }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[60] bg-foreground/40" /><Dialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-card border border-border bg-card p-6 shadow-md focus:outline-none"><Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title><Dialog.Description className="mt-2 text-[13px] text-muted-foreground">{description}</Dialog.Description>{children && <div className="mt-4">{children}</div>}{actions && <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">{actions}</div>}</Dialog.Content></Dialog.Portal></Dialog.Root>
}
