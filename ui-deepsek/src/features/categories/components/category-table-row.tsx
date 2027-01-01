import { Pencil, Trash2 } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge/status-badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatNumber } from '@/lib/format'
import type { CategoryWithCount } from '@/types/catalog.types'

interface CategoryTableRowProps {
  category: CategoryWithCount
  onEdit: (category: CategoryWithCount) => void
  onDeleteRequest: (category: CategoryWithCount) => void
}

export function CategoryTableRow({
  category,
  onEdit,
  onDeleteRequest,
}: CategoryTableRowProps) {
  const isUsed = category.product_count > 0

  return (
    <tr className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40">
      <td className="px-4 py-3.5 sm:px-5">
        <p className="text-sm font-medium text-foreground">{category.name}</p>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium tabular-nums text-foreground">
            {formatNumber(category.product_count)}
          </span>
          {isUsed ? (
            <StatusBadge variant="neutral">produk</StatusBadge>
          ) : (
            <span className="text-[13px] text-muted-foreground">produk</span>
          )}
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-muted-foreground sm:px-5">
        {formatDate(category.created_at)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit kategori ${category.name}`}
            title="Edit"
            className="h-8 w-8"
            onClick={() => onEdit(category)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Hapus kategori ${category.name}`}
            title="Hapus"
            className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDeleteRequest(category)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </td>
    </tr>
  )
}
