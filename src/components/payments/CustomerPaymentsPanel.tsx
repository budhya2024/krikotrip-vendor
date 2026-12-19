import { useState } from 'react'
import { Info, Plus, Trash2 } from 'lucide-react'
import { useBookingPayments, useDeleteCollection } from '@/api/payments'
import { CollectionFormDialog } from '@/components/payments/CollectionFormDialog'
import { PaymentEntryRow } from '@/components/payments/PaymentEntryRow'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { StatusBadge, type BadgeTone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useSession } from '@/context/useApp'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { toUserMessage } from '@/lib/api-error'
import { formatPaymentPartDue, formatPaymentPartStatus } from '@/lib/mappers'
import { formatPaise } from '@/lib/utils'
import type { PaymentEntry, PaymentPartStatus, VendorCollectionPart } from '@/types/api'

interface CustomerPaymentsPanelProps {
  bookingId: string
}

type PaymentDialog =
  | { kind: 'record' }
  | { kind: 'edit'; entry: PaymentEntry }
  | { kind: 'delete'; entry: PaymentEntry }

const PART_STATUS_TONES: Record<PaymentPartStatus, BadgeTone> = {
  paid: 'success',
  partly_paid: 'warning',
  overdue: 'danger',
  due: 'info',
  upcoming: 'neutral',
}

const sectionHeadingClass = 'font-semibold uppercase tracking-wider text-[#64748B]'

function CollectionPartRow({ part }: { part: VendorCollectionPart }) {
  return (
    <div className="flex items-start justify-between gap-3 px-3 py-2">
      <div className="min-w-0">
        <p className="font-medium text-[#0F172A]">{part.label}</p>
        <p className="text-[11px] text-[#64748B]">{formatPaymentPartDue(part)}</p>
      </div>
      <div className="text-right">
        <p className="font-semibold text-[#0F172A] tabular-nums">{formatPaise(part.amountPaise)}</p>
        <p className="text-[11px] text-[#64748B] tabular-nums">
          Paid {formatPaise(part.paidPaise)}
        </p>
        <StatusBadge
          status={formatPaymentPartStatus(part.status)}
          tone={PART_STATUS_TONES[part.status]}
        />
      </div>
    </div>
  )
}

export function CustomerPaymentsPanel({ bookingId }: CustomerPaymentsPanelProps) {
  const { member, canRespondToLeads } = useSession()
  const paymentsQuery = useBookingPayments(bookingId)
  const deleteCollection = useDeleteCollection(bookingId)
  const { notice, showNotice } = useTimedNotice()
  const [dialog, setDialog] = useState<PaymentDialog | null>(null)

  const closeDialog = () => {
    deleteCollection.reset()
    setDialog(null)
  }

  const handleSaved = (message: string) => {
    setDialog(null)
    showNotice('success', message)
  }

  const confirmDelete = (entry: PaymentEntry) => {
    deleteCollection.mutate(entry.id, {
      onSuccess: () => handleSaved(`Collection ${entry.receiptNumber} deleted.`),
    })
  }

  if (paymentsQuery.isPending) {
    return (
      <div className="space-y-2 text-xs">
        <h4 className={sectionHeadingClass}>Customer Payments</h4>
        <p className="text-[#64748B]">Loading customer payments...</p>
      </div>
    )
  }

  if (paymentsQuery.isError) {
    return (
      <div className="space-y-2 text-xs">
        <h4 className={sectionHeadingClass}>Customer Payments</h4>
        <ActionNotice tone="error" message={toUserMessage(paymentsQuery.error)} />
        <Button type="button" variant="secondary" size="sm" onClick={() => void paymentsQuery.refetch()}>
          Try Again
        </Button>
      </div>
    )
  }

  const payments = paymentsQuery.data
  const canRecord = canRespondToLeads && payments.collectionAllowed && (payments.balanceDuePaise === null || payments.balanceDuePaise > 0)

  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <h4 className={sectionHeadingClass}>Customer Payments</h4>
        {canRecord && (
          <Button type="button" size="sm" onClick={() => setDialog({ kind: 'record' })}>
            <Plus className="h-3.5 w-3.5" />
            Record Collection
          </Button>
        )}
      </div>

      {notice && <ActionNotice tone={notice.tone} message={notice.message} />}

      {payments.collectionAllowed ? (
        <>
          <div className="flex items-center justify-between rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <span className="text-[#64748B]">Balance Due</span>
            <span className="text-base font-semibold text-[#0F172A] tabular-nums">
              {formatPaise(payments.balanceDuePaise)}
            </span>
          </div>
          {payments.toCollect.length > 0 && (
            <div className="divide-y divide-[#E2E8F0] rounded-[4px] border border-[#E2E8F0]">
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                To Collect
              </p>
              {payments.toCollect.map((part) => (
                <CollectionPartRow key={part.id} part={part} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="flex items-start gap-2 rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[#475569]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4338CA]" />
          <span>KrikoTrip collects the customer payments for this booking.</span>
        </div>
      )}

      {payments.entries.length > 0 && (
        <div className="divide-y divide-[#E2E8F0] rounded-[4px] border border-[#E2E8F0]">
          <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Your Collections
          </p>
          {payments.entries.map((entry) => (
            <PaymentEntryRow
              key={entry.id}
              entry={entry}
              canManage={canRespondToLeads}
              onEdit={(selected) => setDialog({ kind: 'edit', entry: selected })}
              onDelete={(selected) => setDialog({ kind: 'delete', entry: selected })}
            />
          ))}
        </div>
      )}

      {dialog?.kind === 'record' && (
        <CollectionFormDialog
          bookingId={bookingId}
          entry={null}
          defaultCollectorName={member.name}
          onClose={closeDialog}
          onSaved={handleSaved}
        />
      )}
      {dialog?.kind === 'edit' && (
        <CollectionFormDialog
          bookingId={bookingId}
          entry={dialog.entry}
          defaultCollectorName={member.name}
          onClose={closeDialog}
          onSaved={handleSaved}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete Collection"
          description={`${dialog.entry.receiptNumber} for ${formatPaise(dialog.entry.amountPaise)} will be removed.`}
          confirmLabel={
            <>
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </>
          }
          errorMessage={deleteCollection.isError ? toUserMessage(deleteCollection.error) : null}
          isPending={deleteCollection.isPending}
          onConfirm={() => confirmDelete(dialog.entry)}
          onClose={closeDialog}
        />
      )}
    </div>
  )
}
