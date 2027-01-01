import { useState, type ReactNode } from 'react'
import { Check, CircleAlert, Info, X } from 'lucide-react'
import { ToastContext, type ToastKind, type ToastMessage } from '@/components/shared/toaster/toast-context'

export function ToasterProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastMessage[]>([])
  function toast(input: { title: string; description?: string; kind?: ToastKind }) {
    const id = Date.now() + Math.random()
    setItems((current) => [...current, { ...input, kind: input.kind ?? 'success', id }])
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 3500)
  }
  return <ToastContext.Provider value={{ toast }}>{children}<div className="fixed bottom-4 right-4 z-[80] grid gap-2" aria-live="polite">{items.map((item) => <div className={`flex min-w-[280px] max-w-[min(400px,calc(100vw-32px))] items-start gap-3 rounded-control border border-border bg-card p-3 shadow-lg ${item.kind}`} key={item.id}><span className="grid size-8 shrink-0 place-items-center rounded-control bg-success/10 text-success">{item.kind === 'success' ? <Check size={16} /> : item.kind === 'error' ? <CircleAlert size={16} /> : <Info size={16} />}</span><div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div><button aria-label="Tutup notifikasi" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}><X size={15} /></button></div>)}</div></ToastContext.Provider>
}
