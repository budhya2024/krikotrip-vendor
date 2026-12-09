import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: { value: string; positive: boolean }
  subtitle?: string
  accent?: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose' | 'slate'
  onClick?: () => void
}

const ACCENT_CLASSES: Record<NonNullable<StatCardProps['accent']>, string> = {
  indigo: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  emerald: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  sky: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  rose: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  slate: 'bg-[#F1F5F9] text-[#334155] border-[#E2E8F0]',
}

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  subtitle,
  accent = 'indigo',
  onClick,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-[4px] border border-[#E2E8F0] bg-white p-3 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors',
        onClick && 'cursor-pointer hover:border-[#A5B4FC]',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11.5px] sm:text-xs font-medium text-[#64748B] leading-snug">
          {label}
        </span>
        <div
          className={cn(
            'flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-[4px] border',
            ACCENT_CLASSES[accent],
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1.5">
        <span className="tabular-nums text-[19px] sm:text-[22px] font-semibold tracking-tight text-[#0F172A] leading-none">
          {value}
        </span>

        {trend && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums bg-transparent',
              trend.positive ? 'text-[#047857]' : 'text-[#B45309]',
            )}
          >
            {trend.positive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {trend.value}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-[11px] text-[#94A3B8] truncate">{subtitle}</p>
      )}
    </div>
  )
}
