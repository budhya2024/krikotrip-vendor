import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PaginationProps {
  currentPage: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  className?: string
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5',
        className,
      )}
    >
      <p className="text-xs text-[#64748B] tabular-nums">
        Showing <span className="font-medium text-[#0F172A]">{startItem}</span>–
        <span className="font-medium text-[#0F172A]">{endItem}</span> of{' '}
        <span className="font-medium text-[#0F172A]">{totalItems}</span> records
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex h-7 items-center gap-1 rounded-[4px] border border-[#CBD5E1] bg-white px-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={cn(
              'inline-flex h-7 w-7 items-center justify-center rounded-[4px] border text-xs font-medium tabular-nums cursor-pointer',
              page === currentPage
                ? 'border-[#4338CA] bg-[#4338CA] text-white'
                : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9]',
            )}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex h-7 items-center gap-1 rounded-[4px] border border-[#CBD5E1] bg-white px-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
