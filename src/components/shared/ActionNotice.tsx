import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NoticeTone } from '@/types'

interface ActionNoticeProps {
  tone: NoticeTone
  message: string
  className?: string
}

const TONE_CLASSES: Record<NoticeTone, string> = {
  info: 'border-[#C7D2FE] bg-[#EEF2FF] text-[#3730A3]',
  success: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
  error: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
}

export function ActionNotice({ tone, message, className }: ActionNoticeProps) {
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-center gap-2 rounded-[4px] border px-3.5 py-2.5 text-xs font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}
