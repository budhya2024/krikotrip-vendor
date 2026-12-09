import type { ReactNode } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Pagination } from '@/components/shared/Pagination'
import { cn } from '@/lib/utils'

export interface ColumnDef<T> {
  key: string
  header: string
  align?: 'left' | 'right' | 'center'
  className?: string
  render: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  selectedRowKey?: string | null
  emptyTitle?: string
  emptyDescription?: string
  onResetFilters?: () => void
  pagination?: {
    currentPage: number
    totalItems: number
    pageSize: number
    onPageChange: (page: number) => void
  }
  className?: string
  compact?: boolean
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  selectedRowKey,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search query or filter criteria.',
  onResetFilters,
  pagination,
  className,
  compact = false,
}: DataTableProps<T>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[4px] border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
        className,
      )}
    >
      {data.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={onResetFilters ? 'Reset Filters' : undefined}
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'whitespace-nowrap px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                      col.className,
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {data.map((row) => {
                const key = rowKey(row)
                const isSelected = selectedRowKey === key
                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      'transition-colors',
                      onRowClick && 'cursor-pointer',
                      isSelected ? 'bg-[#F8FAFC]' : 'hover:bg-[#F8FAFC]',
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'text-xs text-[#334155] align-middle',
                          compact ? 'px-3 py-2' : 'px-3.5 py-2.5',
                          col.align === 'right' && 'text-right',
                          col.align === 'center' && 'text-center',
                          col.className,
                        )}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalItems > 0 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalItems={pagination.totalItems}
          pageSize={pagination.pageSize}
          onPageChange={pagination.onPageChange}
        />
      )}
    </div>
  )
}
