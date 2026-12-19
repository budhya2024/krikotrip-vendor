import { useMemo, useState } from 'react'
import { Download, Eye, Printer } from 'lucide-react'
import { useVendorBookings } from '@/api/bookings'
import { downloadCsv, formatCurrency, formatDate } from '@/lib/utils'
import { CustomerPaymentsPanel } from '@/components/payments/CustomerPaymentsPanel'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { DatePicker, type DateRangeValue } from '@/components/shared/DatePicker'
import { DetailPanel } from '@/components/shared/DetailPanel'
import { FilterDropdown } from '@/components/shared/FilterDropdown'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { SearchBar } from '@/components/shared/SearchBar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { TourBooking } from '@/types'

const PAGE_SIZE = 7
const NO_BOOKINGS: TourBooking[] = []

const completionDateOf = (booking: TourBooking): string | null =>
  booking.completionDate ?? booking.tourEndDate

export function CompletedToursPage() {
  const bookingsQuery = useVendorBookings('completed')
  const bookings = bookingsQuery.data ?? NO_BOOKINGS

  const [search, setSearch] = useState('')
  const [destFilter, setDestFilter] = useState('all')
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    preset: 'all',
    from: '',
    to: '',
  })
  const [page, setPage] = useState(1)
  const [viewingTour, setViewingTour] = useState<TourBooking | null>(null)
  const [exportNotice, setExportNotice] = useState<string | null>(null)

  const destinations = useMemo(
    () =>
      Array.from(
        new Set(bookings.flatMap((b) => (b.destination ? [b.destination] : []))),
      ).sort((first, second) => first.localeCompare(second)),
    [bookings],
  )

  const completedTours = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bookings.filter((b) => {
      const matchesSearch =
        !q ||
        b.reference.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        (b.destination ?? '').toLowerCase().includes(q)
      const matchesDest = destFilter === 'all' || b.destination === destFilter

      const compDate = completionDateOf(b) ?? ''
      const matchesFrom = !dateRange.from || compDate >= dateRange.from
      const matchesTo = !dateRange.to || compDate <= dateRange.to

      return matchesSearch && matchesDest && matchesFrom && matchesTo
    })
  }, [bookings, search, destFilter, dateRange])

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return completedTours.slice(start, start + PAGE_SIZE)
  }, [completedTours, page])

  const handleExportCsv = () => {
    downloadCsv(
      'krikotrip-completed-tours.csv',
      [
        'Booking ID',
        'Customer Name',
        'Destination',
        'Tour Start Date',
        'Tour End Date',
        'Total Travellers',
        'Booking Amount',
        'Completion Date',
        'Payment Status',
      ],
      completedTours.map((b) => [
        b.reference,
        b.customerName,
        b.destination,
        b.tourStartDate,
        b.tourEndDate,
        b.totalTravellers,
        b.bookingAmount,
        completionDateOf(b),
        b.paymentStatus,
      ]),
    )
    setExportNotice(`Exported ${completedTours.length} completed tour records to CSV.`)
    setTimeout(() => setExportNotice(null), 3500)
  }

  const columns: ColumnDef<TourBooking>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#0F172A]">{row.reference}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer Name',
      render: (row) => (
        <span className="font-medium text-[#0F172A]">{row.customerName}</span>
      ),
    },
    {
      key: 'destination',
      header: 'Destination',
      render: (row) => <span className="text-xs font-medium">{row.destination ?? '—'}</span>,
    },
    {
      key: 'startDate',
      header: 'Tour Start Date',
      render: (row) => (
        <span className="text-xs text-[#475569] whitespace-nowrap tabular-nums">
          {formatDate(row.tourStartDate)}
        </span>
      ),
    },
    {
      key: 'endDate',
      header: 'Tour End Date',
      render: (row) => (
        <span className="text-xs text-[#475569] whitespace-nowrap tabular-nums">
          {formatDate(row.tourEndDate)}
        </span>
      ),
    },
    {
      key: 'travellers',
      header: 'Travellers',
      align: 'center',
      render: (row) => (
        <span className="text-xs font-medium tabular-nums">{row.totalTravellers}</span>
      ),
    },
    {
      key: 'amount',
      header: 'Booking Amount',
      align: 'right',
      render: (row) => (
        <span className="font-medium text-[#0F172A] tabular-nums">
          {formatCurrency(row.bookingAmount)}
        </span>
      ),
    },
    {
      key: 'completionDate',
      header: 'Completion Date',
      render: (row) => (
        <span className="text-xs text-[#475569] whitespace-nowrap tabular-nums">
          {formatDate(completionDateOf(row))}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment Status',
      render: (row) => <StatusBadge status={row.paymentStatus} showDot />,
    },
    {
      key: 'action',
      header: 'View Details',
      align: 'right',
      render: (row) => (
        <Button variant="secondary" size="sm" onClick={() => setViewingTour(row)}>
          <Eye className="h-3.5 w-3.5" />
          View Details
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
            Completed Tour History
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {exportNotice && (
        <div className="rounded-[4px] border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-2 text-xs font-medium text-[#3730A3]">
          {exportNotice}
        </div>
      )}

      <div className="flex flex-col gap-2.5 rounded-[4px] border border-[#E2E8F0] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
          placeholder="Search booking ID, customer, destination..."
          className="w-full sm:max-w-xs"
        />

        <div className="flex flex-wrap items-center gap-2">
          <DatePicker
            value={dateRange}
            onChange={(val) => {
              setDateRange(val)
              setPage(1)
            }}
          />
          <FilterDropdown
            prefixLabel="Destination"
            value={destFilter}
            onChange={(v) => {
              setDestFilter(v)
              setPage(1)
            }}
            options={[
              { label: 'All Destinations', value: 'all' },
              ...destinations.map((d) => ({ label: d, value: d })),
            ]}
            className="sm:w-[210px]"
          />
        </div>
      </div>

      {bookingsQuery.isPending ? (
        <LoadingState title="Loading completed tours" />
      ) : bookingsQuery.isError ? (
        <ErrorState error={bookingsQuery.error} onRetry={() => void bookingsQuery.refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={paginated}
          rowKey={(r) => r.id}
          onResetFilters={() => {
            setSearch('')
            setDestFilter('all')
            setDateRange({ preset: 'all', from: '', to: '' })
            setPage(1)
          }}
          pagination={{
            currentPage: page,
            totalItems: completedTours.length,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
          }}
        />
      )}

      <DetailPanel
        open={Boolean(viewingTour)}
        onClose={() => setViewingTour(null)}
        title={viewingTour ? `${viewingTour.reference} — Completed Tour Summary` : ''}
        subtitle={viewingTour?.packageName ?? undefined}
        badge={
          viewingTour ? <StatusBadge status="Completed" showDot /> : undefined
        }
        footer={
          <Button variant="secondary" onClick={() => setViewingTour(null)}>
            Close
          </Button>
        }
      >
        {viewingTour && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <div>
                <span className="text-[#64748B] block">Customer</span>
                <span className="font-semibold text-[#0F172A]">
                  {viewingTour.customerName}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Destination</span>
                <span className="font-semibold text-[#0F172A]">
                  {viewingTour.destination ?? '—'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Tour Period</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {formatDate(viewingTour.tourStartDate)} –{' '}
                  {formatDate(viewingTour.tourEndDate)}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Completion Date</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {formatDate(completionDateOf(viewingTour))}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Booking Amount</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  {formatCurrency(viewingTour.bookingAmount)}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Payment Status</span>
                <div className="mt-0.5">
                  <StatusBadge status={viewingTour.paymentStatus} showDot />
                </div>
              </div>
            </div>

            <CustomerPaymentsPanel key={viewingTour.id} bookingId={viewingTour.id} />

            <div className="space-y-2">
              <h4 className="font-semibold uppercase tracking-wider text-[#64748B]">
                Executed Itinerary
              </h4>
              <div className="divide-y divide-[#E2E8F0] rounded-[4px] border border-[#E2E8F0]">
                {viewingTour.itinerarySummary.map((line, idx) => (
                  <div key={idx} className="px-3 py-2 text-[#334155]">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailPanel>
    </div>
  )
}
