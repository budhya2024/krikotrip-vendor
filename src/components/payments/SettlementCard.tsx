import { useVendorSettlement } from '@/api/payments'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { StatusBadge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime, formatPaymentMethod } from '@/lib/mappers'
import { cn, formatPaise } from '@/lib/utils'
import type { CashHandover, VendorSettlement, VendorSettlementSummary } from '@/types/api'

interface SettlementLine {
  key: keyof VendorSettlementSummary
  label: string
}

const SETTLEMENT_LINES: SettlementLine[] = [
  { key: 'completedSharePaise', label: 'Your share for completed tours' },
  { key: 'upcomingSharePaise', label: 'Upcoming share' },
  { key: 'collectedPaise', label: 'Cash you collected' },
  { key: 'refundedByVendorPaise', label: 'Refunded by you' },
  { key: 'handedOverPaise', label: 'Handed over to KrikoTrip' },
  { key: 'payoutsPaidPaise', label: 'Payouts paid to you' },
  { key: 'cashHeldPaise', label: 'Cash you hold' },
]

const describeNetBalance = (owedToVendorPaise: number) => {
  if (owedToVendorPaise > 0) {
    return { label: 'KrikoTrip owes you', className: 'text-[#047857]' }
  }
  if (owedToVendorPaise < 0) {
    return { label: 'You owe KrikoTrip', className: 'text-[#B91C1C]' }
  }
  return { label: 'All settled', className: 'text-[#0F172A]' }
}

const bookingReferences = (settlement: VendorSettlement): Map<string, string> =>
  new Map(settlement.bookings.map((booking) => [booking.enquiryId, booking.reference]))

function SettlementDetails({ settlement }: { settlement: VendorSettlement }) {
  const { summary } = settlement
  const netBalance = describeNetBalance(summary.owedToVendorPaise)
  const references = bookingReferences(settlement)
  const referenceOf = (handover: CashHandover): string =>
    (handover.enquiryId ? references.get(handover.enquiryId) : undefined) ?? '—'

  const columns: ColumnDef<CashHandover>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
          {formatDateTime(row.handedOverAt)}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (
        <span
          className={cn(
            'font-semibold text-[#0F172A] tabular-nums',
            row.status === 'void' && 'line-through',
          )}
        >
          {formatPaise(row.amountPaise)}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (row) => (
        <span className="text-xs text-[#475569]">{formatPaymentMethod(row.method)}</span>
      ),
    },
    {
      key: 'receivedBy',
      header: 'Received By',
      render: (row) => <span className="text-xs text-[#0F172A]">{row.receivedByName}</span>,
    },
    {
      key: 'booking',
      header: 'Booking ID',
      render: (row) => (
        <span className="font-mono text-xs text-[#4338CA]">
          {referenceOf(row)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div>
          <StatusBadge
            status={row.status === 'void' ? 'Void' : 'Confirmed'}
            tone={row.status === 'void' ? 'neutral' : 'success'}
          />
          {row.status === 'void' && row.statusReason && (
            <span className="block text-[11px] text-[#B91C1C]">{row.statusReason}</span>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] text-[#64748B]">{netBalance.label}</p>
          <p
            className={cn(
              'mt-1 text-[22px] font-semibold tracking-tight tabular-nums',
              netBalance.className,
            )}
          >
            {formatPaise(Math.abs(summary.owedToVendorPaise))}
          </p>
          <p className="mt-1 text-[11px] text-[#94A3B8]">
            Completed share minus payouts paid and the cash you hold
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-[4px] border border-[#E2E8F0] p-3 text-xs lg:col-span-2 sm:grid-cols-3">
          {SETTLEMENT_LINES.map((line) => (
            <div key={line.key}>
              <span className="block text-[#64748B]">{line.label}</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {formatPaise(summary[line.key])}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Cash Handed Over to KrikoTrip
        </h4>
        <DataTable
          columns={columns}
          data={settlement.handovers}
          rowKey={(row) => row.id}
          emptyTitle="No handovers yet"
          emptyDescription="Cash you hand over to KrikoTrip appears here once it is recorded."
          compact
        />
      </div>
    </div>
  )
}

export function SettlementCard() {
  const settlementQuery = useVendorSettlement()

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Settlement with KrikoTrip</CardTitle>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Your share of bookings, customer cash you collected and what is left to settle
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {settlementQuery.isPending ? (
          <LoadingState title="Loading settlement" />
        ) : settlementQuery.isError ? (
          <ErrorState
            error={settlementQuery.error}
            onRetry={() => void settlementQuery.refetch()}
          />
        ) : (
          <SettlementDetails settlement={settlementQuery.data} />
        )}
      </CardContent>
    </Card>
  )
}
