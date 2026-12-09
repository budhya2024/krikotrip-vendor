import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface FilterOption {
  label: string
  value: string
}

interface FilterDropdownProps {
  value: string
  onChange: (value: string) => void
  options: FilterOption[]
  placeholder?: string
  className?: string
  prefixLabel?: string
}

export function FilterDropdown({
  value,
  onChange,
  options,
  placeholder = 'Filter',
  className,
  prefixLabel,
}: FilterDropdownProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={cn('w-full sm:w-[175px]', className)}>
        <div className="flex items-center gap-1.5 truncate">
          {prefixLabel && (
            <span className="text-[11px] font-medium text-[#64748B]">
              {prefixLabel}:
            </span>
          )}
          <SelectValue placeholder={placeholder} />
        </div>
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
