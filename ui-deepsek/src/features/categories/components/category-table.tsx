import { Plus, Tags } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state/empty-state'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CategoryTableRow } from '@/features/categories/components/category-table-row'
import type { CategoryWithCount } from '@/types/catalog.types'

interface CategoryTableProps {
  categories: CategoryWithCount[]
  onEdit: (category: CategoryWithCount) => void
  onDeleteRequest: (category: CategoryWithCount) => void
  onAdd: () => void
}

export function CategoryTable({
  categories,
  onEdit,
  onDeleteRequest,
  onAdd,
}: CategoryTableProps) {
  return (
    <Card
      title="Category List"
      description="Daftar seluruh kategori beserta jumlah produk terkait."
      contentClassName="p-0 sm:p-0"
    >
      {categories.length === 0 ? (
        <div className="py-6">
          <EmptyState
            icon={Tags}
            title="Belum ada kategori"
            description="Tambahkan kategori pertama untuk mulai mengelompokkan produk."
            action={
              <Button size="sm" onClick={onAdd}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Category
              </Button>
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="border-y border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                  Category Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                  Product Count
                </th>
                <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                  Created Date
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-medium sm:px-5"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <CategoryTableRow
                  key={category.id}
                  category={category}
                  onEdit={onEdit}
                  onDeleteRequest={onDeleteRequest}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
