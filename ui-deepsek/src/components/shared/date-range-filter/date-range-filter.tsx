import { Input } from '@/components/ui/input'

interface DateRangeFilterProps {
  from: string
  to: string
  onChange: (range: { from: string; to: string }) => void
  error?: string
  disabled?: boolean
}

export function DateRangeFilter({
  from,
  to,
  onChange,
  error,
  disabled = false,
}: DateRangeFilterProps) {
  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-auto">
      <div className="flex flex-row items-end gap-2">
        <label className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-none">
          <span className="text-xs font-medium text-muted-foreground">Dari</span>
          <Input
            type="date"
            aria-label="Tanggal mulai"
            aria-invalid={Boolean(error)}
            value={from}
            max={to || undefined}
            disabled={disabled}
            onChange={(event) => onChange({ from: event.target.value, to })}
            className="h-9 w-full bg-card sm:w-[142px]"
          />
        </label>
        <label className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-none">
          <span className="text-xs font-medium text-muted-foreground">Sampai</span>
          <Input
            type="date"
            aria-label="Tanggal selesai"
            aria-invalid={Boolean(error)}
            value={to}
            min={from || undefined}
            disabled={disabled}
            onChange={(event) => onChange({ from, to: event.target.value })}
            className="h-9 w-full bg-card sm:w-[142px]"
          />
        </label>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
