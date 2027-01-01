import { CircleAlert } from 'lucide-react'

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center"><CircleAlert className="text-destructive" size={20} /><p className="text-[13px] text-muted-foreground">{message}</p><button className="rounded-control px-3 py-2 text-[13px] font-medium text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary" onClick={onRetry}>Coba lagi</button></div>
}
