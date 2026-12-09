import { Calendar, SlidersHorizontal } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AVAILABLE_YEARS,
  getMonthBounds,
  MONTHS,
  type DashboardPeriodValue,
  type PeriodFilterMode,
} from '@/lib/periodFilter'
import { cn } from '@/lib/utils'

interface DashboardPeriodFilterProps {
  value: DashboardPeriodValue
  onChange: (next: DashboardPeriodValue) => void
  className?: string
}

export function DashboardPeriodFilter({
  value,
  onChange,
  className,
}: DashboardPeriodFilterProps) {
  const handleModeChange = (mode: PeriodFilterMode) => {
    if (mode === 'month') {
      const yr = value.year === 'all' ? 2026 : value.year
      const bounds = getMonthBounds(yr, value.monthIndex)
      onChange({
        ...value,
        mode: 'month',
        year: yr,
        from: bounds.from,
        to: bounds.to,
      })
    } else if (mode === 'year') {
      const yr = value.year
      onChange({
        ...value,
        mode: 'year',
        from: yr === 'all' ? '2025-01-01' : `${yr}-01-01`,
        to: yr === 'all' ? '2026-12-31' : `${yr}-12-31`,
      })
    } else {
      onChange({
        ...value,
        mode: 'custom',
        from: value.from || '2026-11-01',
        to: value.to || '2026-12-01',
      })
    }
  }

  const handleMonthSelect = (monthStr: string) => {
    const monthIndex = Number(monthStr)
    const yr = value.year === 'all' ? 2026 : value.year
    const bounds = getMonthBounds(yr, monthIndex)
    onChange({
      ...value,
      mode: 'month',
      year: yr,
      monthIndex,
      from: bounds.from,
      to: bounds.to,
    })
  }

  const handleYearSelect = (yearStr: string) => {
    if (yearStr === 'all') {
      onChange({
        ...value,
        year: 'all',
        from: '2025-01-01',
        to: '2026-12-31',
      })
      return
    }
    const yr = Number(yearStr)
    if (value.mode === 'month') {
      const bounds = getMonthBounds(yr, value.monthIndex)
      onChange({
        ...value,
        year: yr,
        from: bounds.from,
        to: bounds.to,
      })
    } else {
      onChange({
        ...value,
        year: yr,
        from: `${yr}-01-01`,
        to: `${yr}-12-31`,
      })
    }
  }

  return (
    <div
      className={cn(
        'flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center rounded-[4px] border border-[#E2E8F0] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
        className,
      )}
    >
      {/* Mode Label + Segmented Switch */}
      <div className="flex items-center gap-2">
        <span className="hidden md:inline-flex items-center gap-1 pl-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          <SlidersHorizontal className="h-3 w-3" />
          Filter
        </span>

        <div className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto items-center rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
          {(
            [
              { key: 'month', label: 'Month' },
              { key: 'year', label: 'Year' },
              { key: 'custom', label: 'Custom' },
            ] as const
          ).map((tab) => {
            const active = value.mode === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleModeChange(tab.key)}
                className={cn(
                  'rounded-[4px] px-2.5 py-1 text-center text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  active
                    ? 'bg-[#4338CA] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Month Mode Controls */}
      {value.mode === 'month' && (
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center">
          <Select
            value={String(value.monthIndex)}
            onValueChange={handleMonthSelect}
          >
            <SelectTrigger className="w-full sm:w-[132px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, idx) => (
                <SelectItem key={m} value={String(idx)}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(value.year === 'all' ? 2026 : value.year)}
            onValueChange={handleYearSelect}
          >
            <SelectTrigger className="w-full sm:w-[92px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_YEARS.map((yr) => (
                <SelectItem key={yr} value={String(yr)}>
                  {yr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Year Mode Controls */}
      {value.mode === 'year' && (
        <Select value={String(value.year)} onValueChange={handleYearSelect}>
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {AVAILABLE_YEARS.map((yr) => (
              <SelectItem key={yr} value={String(yr)}>
                {yr}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Custom Range Controls */}
      {value.mode === 'custom' && (
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center">
          <div className="flex h-8 min-w-0 items-center gap-1.5 rounded-[4px] border border-[#CBD5E1] bg-white px-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <input
              type="date"
              aria-label="From date"
              value={value.from}
              onChange={(e) => onChange({ ...value, from: e.target.value })}
              className="w-full min-w-0 bg-transparent text-xs text-[#0F172A] focus:outline-none tabular-nums"
            />
          </div>
          <div className="flex h-8 min-w-0 items-center gap-1.5 rounded-[4px] border border-[#CBD5E1] bg-white px-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <input
              type="date"
              aria-label="To date"
              value={value.to}
              onChange={(e) => onChange({ ...value, to: e.target.value })}
              className="w-full min-w-0 bg-transparent text-xs text-[#0F172A] focus:outline-none tabular-nums"
            />
          </div>
        </div>
      )}
    </div>
  )
}
