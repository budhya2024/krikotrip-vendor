import { formatDate } from '@/lib/utils'

export type PeriodFilterMode = 'month' | 'year' | 'custom'

export interface DashboardPeriodValue {
  mode: PeriodFilterMode
  year: number | 'all'
  monthIndex: number // 0..11
  from: string
  to: string
}

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export const AVAILABLE_YEARS = [2025, 2026]

export function getMonthBounds(year: number, monthIndex: number): { from: string; to: string } {
  const mm = String(monthIndex + 1).padStart(2, '0')
  const lastDay = new Date(year, monthIndex + 1, 0).getDate()
  return {
    from: `${year}-${mm}-01`,
    to: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`,
  }
}

export function getPeriodLabel(value: DashboardPeriodValue): string {
  if (value.mode === 'month') {
    const yr = value.year === 'all' ? 2026 : value.year
    return `${MONTHS[value.monthIndex]} ${yr}`
  }
  if (value.mode === 'year') {
    return value.year === 'all' ? 'All Years (2025–2026)' : `Full Year ${value.year}`
  }
  if (value.from && value.to) {
    return `${formatDate(value.from)} – ${formatDate(value.to)}`
  }
  if (value.from) return `From ${formatDate(value.from)}`
  if (value.to) return `Until ${formatDate(value.to)}`
  return 'Custom Range'
}
