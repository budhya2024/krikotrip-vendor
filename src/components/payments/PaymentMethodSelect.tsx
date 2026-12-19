import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatPaymentMethod, PAYMENT_METHODS } from '@/lib/mappers'
import type { PaymentMethod } from '@/types/api'

interface PaymentMethodSelectProps {
  id: string
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
}

export function PaymentMethodSelect({ id, value, onChange }: PaymentMethodSelectProps) {
  const selectMethod = (next: string) => {
    const method = PAYMENT_METHODS.find((candidate) => candidate === next)
    if (method) onChange(method)
  }

  return (
    <Select value={value} onValueChange={selectMethod}>
      <SelectTrigger id={id}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PAYMENT_METHODS.map((method) => (
          <SelectItem key={method} value={method}>
            {formatPaymentMethod(method)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
