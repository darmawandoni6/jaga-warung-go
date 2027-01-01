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
  return <ToastContext.Provider value={{ toast }}>{children}<div className="toast-stack" aria-live="polite">{items.map((item) => <div className={`toast-card ${item.kind}`} key={item.id}><span className="toast-icon">{item.kind === 'success' ? <Check size={16} /> : item.kind === 'error' ? <CircleAlert size={16} /> : <Info size={16} />}</span><div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div><button aria-label="Tutup notifikasi" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}><X size={15} /></button></div>)}</div></ToastContext.Provider>
}
