import { useEffect, useRef, useState } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn, formatDate } from '@/lib/utils'

export interface DateRangeValue {
  preset: string
  from: string
  to: string
}

interface DatePickerProps {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
  className?: string
}

const PRESETS: { id: string; label: string; from: string; to: string }[] = [
  { id: '7d', label: 'Last 7 Days', from: '2026-11-24', to: '2026-12-01' },
  { id: '30d', label: 'Last 30 Days', from: '2026-11-01', to: '2026-12-01' },
  { id: '90d', label: 'This Quarter', from: '2026-09-01', to: '2026-12-01' },
  { id: 'ytd', label: 'Year to Date', from: '2026-01-01', to: '2026-12-01' },
  { id: 'all', label: 'All Time', from: '', to: '' },
]

export function DatePicker({ value, onChange, className }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [customFrom, setCustomFrom] = useState(value.from)
  const [customTo, setCustomTo] = useState(value.to)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const activeLabel =
    value.preset === 'custom' && (value.from || value.to)
      ? `${value.from ? formatDate(value.from) : 'Start'} – ${value.to ? formatDate(value.to) : 'Now'}`
      : PRESETS.find((p) => p.id === value.preset)?.label ?? 'Select Dates'

  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 items-center gap-2 rounded-[4px] border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0F172A] hover:border-[#94A3B8] focus:border-[#4338CA] focus:outline-none cursor-pointer"
      >
        <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
        <span>{activeLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-1 w-72 rounded-[4px] border border-[#E2E8F0] bg-white p-3 shadow-md">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Quick Presets
          </p>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {PRESETS.map((preset) => {
              const selected = value.preset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChange({ preset: preset.id, from: preset.from, to: preset.to })
                    setCustomFrom(preset.from)
                    setCustomTo(preset.to)
                    setOpen(false)
                  }}
                  className={cn(
                    'rounded-[4px] border px-2 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer',
                    selected
                      ? 'border-[#4338CA] bg-[#EEF2FF] text-[#3730A3]'
                      : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]',
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>

          <div className="border-t border-[#E2E8F0] pt-2.5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Custom Range
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] text-[#64748B]">From</label>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="h-7 w-full rounded-[4px] border border-[#CBD5E1] px-2 text-xs text-[#0F172A] focus:border-[#4338CA] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#64748B]">To</label>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="h-7 w-full rounded-[4px] border border-[#CBD5E1] px-2 text-xs text-[#0F172A] focus:border-[#4338CA] focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-2.5 flex justify-end gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onChange({ preset: 'custom', from: customFrom, to: customTo })
                  setOpen(false)
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
