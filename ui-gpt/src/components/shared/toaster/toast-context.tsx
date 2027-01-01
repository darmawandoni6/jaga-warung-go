import { createContext } from 'react'

export type ToastKind = 'success' | 'error' | 'info'
export interface ToastMessage { id: number; title: string; description?: string; kind: ToastKind }
export interface ToastContextValue { toast: (input: { title: string; description?: string; kind?: ToastKind }) => void }
export const ToastContext = createContext<ToastContextValue | null>(null)
