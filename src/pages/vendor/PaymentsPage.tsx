import { useMemo, useState } from 'react'
import { CheckCircle2, CreditCard, Download, Wallet } from 'lucide-react'
import { useApp } from '@/context/useApp'
import { downloadCsv, formatCurrency, formatDate } from '@/lib/utils'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { FilterDropdown } from '@/components/shared/FilterDropdown'
import { SearchBar } from '@/components/shared/SearchBar'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { PaymentRecord } from '@/types'

interface PaymentsPageProps {
  vendorId?: string
  title?: string
}

export function PaymentsPage({
  vendorId,
  title = 'Payment History',
}: PaymentsPageProps) {
  const { payments } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const scoped = useMemo(() => {
    const q = search.trim().toLowerCase()
    return payments
      .filter((p) => (!vendorId ? true : p.vendorId === vendorId))
      .filter((p) => {
        const matchesQ =
          !q ||
          p.id.toLowerCase().includes(q) ||
          p.bookingId.toLowerCase().includes(q) ||
          p.vendorName.toLowerCase().includes(q) ||
          p.customerName.toLowerCase().includes(q)
        const matchesStatus = statusFilter === 'all' || p.status === statusFilter
        return matchesQ && matchesStatus
      })
  }, [payments, vendorId, search, statusFilter])

  const totalGross = scoped.reduce((sum, p) => sum + p.grossAmount, 0)
  const totalCommission = scoped.reduce((sum, p) => sum + p.commissionAmount, 0)
  const totalNet = scoped.reduce((sum, p) => sum + p.netPayout, 0)

  const columns: ColumnDef<PaymentRecord>[] = [
    {
      key: 'id',
      header: 'Payout ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#0F172A]">{row.id}</span>
      ),
    },
    {
      key: 'bookingId',
      header: 'Booking ID',
      render: (row) => (
        <span className="font-mono text-xs text-[#4338CA]">{row.bookingId}</span>
      ),
    },
    ...(!vendorId
      ? [
          {
            key: 'vendor',
            header: 'Vendor Partner',
            render: (row: PaymentRecord) => (
              <span className="text-xs font-medium text-[#0F172A]">
                {row.vendorName}
              </span>
            ),
          },
        ]
      : []),
    {
      key: 'customer',
      header: 'Customer / Destination',
      render: (row) => (
        <span className="text-xs font-medium text-[#0F172A]">{row.customerName}</span>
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
      render: (row) => <span className="text-xs text-[#475569]">{row.paymentMethod}</span>,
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
              ['Payout ID', 'Booking ID', 'Vendor', 'Customer', 'Gross', 'Fee', 'Net', 'Status'],
              scoped.map((p) => [
                p.id,
                p.bookingId,
                p.vendorName,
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

      <DataTable
        columns={columns}
        data={scoped}
        rowKey={(r) => r.id}
        onResetFilters={() => {
          setSearch('')
          setStatusFilter('all')
        }}
      />
    </div>
  )
}
