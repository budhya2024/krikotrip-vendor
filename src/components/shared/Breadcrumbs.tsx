import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BreadcrumbItem {
  label: string
  onClick?: () => void
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  className?: string
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center gap-1.5 text-[12px]', className)}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        return (
          <div key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
            {item.onClick && !isLast ? (
              <button
                type="button"
                onClick={item.onClick}
                className="font-medium text-slate-500 transition-colors hover:text-[#4338CA] cursor-pointer"
              >
                {item.label}
              </button>
            ) : (
              <span
                className={
                  isLast ? 'font-semibold text-slate-800' : 'font-medium text-slate-500'
                }
              >
                {item.label}
              </span>
            )}
          </div>
        )
      })}
    </nav>
  )
}
