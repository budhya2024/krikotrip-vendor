import { useMemo, useState } from 'react'
import { CheckCircle2, CreditCard, Download, Wallet } from 'lucide-react'
import { useVendorPayouts } from '@/api/payouts'
import { downloadCsv, formatCurrency, formatDate } from '@/lib/utils'
import { SettlementCard } from '@/components/payments/SettlementCard'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { FilterDropdown } from '@/components/shared/FilterDropdown'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { SearchBar } from '@/components/shared/SearchBar'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { PaymentRecord } from '@/types'

interface PaymentsPageProps {
  title?: string
}

const NO_PAYMENTS: PaymentRecord[] = []

const sumKnownAmounts = (amounts: (number | null)[]): number | null =>
  amounts.reduce<number | null>(
    (sum, amount) => (amount === null ? sum : (sum ?? 0) + amount),
    null,
  )

const includesQuery = (value: string | null, query: string): boolean =>
  (value ?? '').toLowerCase().includes(query)

export function PaymentsPage({ title = 'Payment History' }: PaymentsPageProps) {
  const payoutsQuery = useVendorPayouts()
  const payments = payoutsQuery.data ?? NO_PAYMENTS
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const scoped = useMemo(() => {
    const q = search.trim().toLowerCase()
    return payments.filter((p) => {
      const matchesQ =
        !q ||
        includesQuery(p.payoutReference, q) ||
        includesQuery(p.bookingReference, q) ||
        includesQuery(p.customerName, q)
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter
      return matchesQ && matchesStatus
    })
  }, [payments, search, statusFilter])

  const totalGross = sumKnownAmounts(scoped.map((p) => p.grossAmount))
  const totalCommission = sumKnownAmounts(scoped.map((p) => p.commissionAmount))
  const totalNet = scoped.reduce((sum, p) => sum + p.netPayout, 0)

  const columns: ColumnDef<PaymentRecord>[] = [
    {
      key: 'id',
      header: 'Payout ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#0F172A]">
          {row.payoutReference ?? '—'}
        </span>
      ),
    },
    {
      key: 'bookingId',
      header: 'Booking ID',
      render: (row) => (
        <span className="font-mono text-xs text-[#4338CA]">{row.bookingReference ?? '—'}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer / Destination',
      render: (row) => (
        <span className="text-xs font-medium text-[#0F172A]">{row.customerName ?? '—'}</span>
      ),
    },
    {
      key: 'gross',
      header: 'Gross Amount',
      align: 'right',
      render: (row) => (
        <span className="text-xs tabular-nums">{formatCurrency(row.grossAmount)}</span>
      ),
    },
    {
      key: 'commission',
      header: 'Platform Fee',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums">
          {formatCurrency(row.commissionAmount)}
        </span>
      ),
    },
    {
      key: 'net',
      header: 'Net Payout',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#0F172A] tabular-nums">
          {formatCurrency(row.netPayout)}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (row) => (
        <span className="text-xs text-[#475569]">{row.paymentMethod ?? '—'}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums">
          {formatDate(row.transactionDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} showDot />,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">{title}</h1>
        </div>

        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv(
              'krikotrip-payments.csv',
              ['Payout ID', 'Booking ID', 'Customer', 'Gross', 'Fee', 'Net', 'Status'],
              scoped.map((p) => [
                p.payoutReference,
                p.bookingReference,
                p.customerName,
                p.grossAmount,
                p.commissionAmount,
                p.netPayout,
                p.status,
              ]),
            )
          }
        >
          <Download className="h-3.5 w-3.5" />
          Export Statement
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <StatCard
          label="Gross Collections"
          value={formatCurrency(totalGross)}
          icon={CreditCard}
          accent="indigo"
        />
        <StatCard
          label="Platform Commission"
          value={formatCurrency(totalCommission)}
          icon={Wallet}
          accent="amber"
        />
        <StatCard
          label="Net Vendor Payouts"
          value={formatCurrency(totalNet)}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <SettlementCard />

      <div className="flex flex-col gap-2.5 rounded-[4px] border border-[#E2E8F0] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search payout ID, booking ID, vendor..."
          className="w-full sm:max-w-xs"
        />
        <FilterDropdown
          prefixLabel="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'All Statuses', value: 'all' },
            { label: 'Settled', value: 'Settled' },
            { label: 'Processing', value: 'Processing' },
            { label: 'On Hold', value: 'On Hold' },
          ]}
        />
      </div>

      {payoutsQuery.isPending ? (
        <LoadingState title="Loading payment history" />
      ) : payoutsQuery.isError ? (
        <ErrorState error={payoutsQuery.error} onRetry={() => void payoutsQuery.refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={scoped}
          rowKey={(r) => r.id}
          onResetFilters={() => {
            setSearch('')
            setStatusFilter('all')
          }}
        />
      )}
    </div>
  )
}
