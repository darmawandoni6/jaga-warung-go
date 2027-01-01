import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PaginationProps {
  page: number
  totalPage: number
  total: number
  perPage: number
  onPageChange: (page: number) => void
}

export function Pagination({
  page,
  totalPage,
  total,
  perPage,
  onPageChange,
}: PaginationProps) {
  if (total === 0) return null

  const safeTotalPage = Math.max(totalPage, 1)
  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-xs text-muted-foreground">
        Menampilkan {from}–{to} dari {total} data
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Sebelumnya
        </Button>
        <span className="px-1 text-xs font-medium tabular-nums text-muted-foreground">
          {page} / {safeTotalPage}
        </span>
        <Button
          variant="outline"
          size="sm"
          aria-label="Halaman berikutnya"
          disabled={page >= safeTotalPage}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
