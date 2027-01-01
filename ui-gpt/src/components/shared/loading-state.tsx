export function LoadingState({ label = 'Memuat data...' }: { label?: string }) {
  return <div className="grid min-h-32 place-items-center text-[13px] text-muted-foreground" role="status"><span className="animate-pulse">{label}</span></div>
}
