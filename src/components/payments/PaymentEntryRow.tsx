import { Pencil, Timer, Trash2 } from 'lucide-react'
import { StatusBadge, type BadgeTone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCountdown, useRemainingMs } from '@/hooks/useRemainingMs'
import { formatDateTime, formatPaymentEntryStatus, formatPaymentMethod } from '@/lib/mappers'
import { cn, formatPaise } from '@/lib/utils'
import type { PaymentEntry, PaymentEntryStatus } from '@/types/api'

const ENTRY_STATUS_TONES: Record<PaymentEntryStatus, BadgeTone> = {
  pending: 'warning',
  confirmed: 'success',
  rejected: 'danger',
  void: 'neutral',
}

interface EntryActionsProps {
  entry: PaymentEntry
  onEdit: (entry: PaymentEntry) => void
  onDelete: (entry: PaymentEntry) => void
}

function EditWindowActions({ entry, onEdit, onDelete }: EntryActionsProps) {
  const remainingMs = useRemainingMs(entry.editableUntil)
  if (remainingMs === 0) return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
      <span className="inline-flex items-center gap-1 text-[11px] text-[#B45309] tabular-nums">
        <Timer className="h-3 w-3" />
        Editable for {formatCountdown(remainingMs)}
      </span>
      <div className="flex items-center gap-1.5">
        <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(entry)}>
          <Pencil className="h-3 w-3" />
          Edit
        </Button>
        <Button
          type="button"
          variant="destructive-outline"
          size="sm"
          onClick={() => onDelete(entry)}
        >
          <Trash2 className="h-3 w-3" />
          Delete
        </Button>
      </div>
    </div>
  )
}

interface PaymentEntryRowProps extends EntryActionsProps {
  canManage: boolean
}

export function PaymentEntryRow({ entry, canManage, onEdit, onDelete }: PaymentEntryRowProps) {
  const isStruckOut = entry.status === 'rejected' || entry.status === 'void'

  return (
    <div className="space-y-1 px-3 py-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[#0F172A]">
            <span className={cn('font-semibold tabular-nums', isStruckOut && 'line-through')}>
              {formatPaise(entry.amountPaise)}
            </span>
            <span className="text-[#475569]"> · {formatPaymentMethod(entry.method)}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
            {formatDateTime(entry.receivedAt)} · {entry.receiptNumber}
          </p>
          <p className="text-[11px] text-[#64748B]">Collected by {entry.handledByName}</p>
        </div>
        <StatusBadge
          status={formatPaymentEntryStatus(entry.status)}
          tone={ENTRY_STATUS_TONES[entry.status]}
          className="whitespace-normal text-right"
        />
      </div>
      {entry.reference && (
        <p className="text-[11px] text-[#475569]">Reference: {entry.reference}</p>
      )}
      {entry.note && <p className="text-[11px] text-[#475569]">{entry.note}</p>}
      {isStruckOut && entry.statusReason && (
        <p className="text-[11px] text-[#B91C1C]">Reason: {entry.statusReason}</p>
      )}
      {canManage && entry.canEdit && (
        <EditWindowActions entry={entry} onEdit={onEdit} onDelete={onDelete} />
      )}
    </div>
  )
}
