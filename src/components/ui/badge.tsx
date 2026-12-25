import * as React from 'react'
import { cn } from '@/lib/utils'

export type BadgeTone =
  | 'neutral'
  | 'indigo'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

const toneTextClasses: Record<BadgeTone, string> = {
  neutral: 'text-[#475569]',
  indigo: 'text-[#4338CA]',
  success: 'text-[#047857]',
  warning: 'text-[#B45309]',
  danger: 'text-[#B91C1C]',
  info: 'text-[#0369A1]',
}

const dotClasses: Record<BadgeTone, string> = {
  neutral: 'bg-[#64748B]',
  indigo: 'bg-[#4338CA]',
  success: 'bg-[#059669]',
  warning: 'bg-[#D97706]',
  danger: 'bg-[#DC2626]',
  info: 'bg-[#0284C7]',
}

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  Active: 'success',
  'Pending Review': 'warning',
  Suspended: 'danger',
  Available: 'success',
  'Near Capacity': 'warning',
  Unavailable: 'neutral',
  Pending: 'warning',
  New: 'info',
  Accepted: 'indigo',
  Rejected: 'danger',
  Converted: 'success',
  'Pending Response': 'warning',
  Declined: 'danger',
  Reassigned: 'neutral',
  Taken: 'neutral',
  Closed: 'neutral',
  Paid: 'success',
  Settled: 'success',
  Partial: 'warning',
  Processing: 'info',
  'On Hold': 'danger',
  Refunded: 'neutral',
  Confirmed: 'indigo',
  Upcoming: 'info',
  Ongoing: 'warning',
  Completed: 'success',
  Cancelled: 'danger',
  Lead: 'indigo',
  Booking: 'info',
  Payment: 'success',
  Vendor: 'warning',
  System: 'neutral',
}

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: string
  tone?: BadgeTone
  showDot?: boolean
}

export function StatusBadge({
  status,
  tone,
  showDot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const resolvedTone = tone ?? STATUS_TONE_MAP[status] ?? 'neutral'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium leading-4 whitespace-nowrap bg-transparent',
        toneTextClasses[resolvedTone],
        className,
      )}
      {...props}
    >
      {showDot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-[1px] shrink-0', dotClasses[resolvedTone])}
        />
      )}
      {status}
    </span>
  )
}
