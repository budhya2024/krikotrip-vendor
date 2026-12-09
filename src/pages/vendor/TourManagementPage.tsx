import { useMemo, useState } from 'react'
import { Eye, MapPin, Phone, Users } from 'lucide-react'
import { useApp } from '@/context/useApp'
import { DESTINATIONS } from '@/data/mockData'
import { formatCurrency, formatDate } from '@/lib/utils'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { DetailPanel } from '@/components/shared/DetailPanel'
import { FilterDropdown } from '@/components/shared/FilterDropdown'
import { SearchBar } from '@/components/shared/SearchBar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { TourBooking, TourStatus } from '@/types'

interface TourManagementPageProps {
  title?: string
  vendorId?: string
  initialTourStatus?: string
}

const PAGE_SIZE = 7

export function TourManagementPage({
  title = 'Tour Management',
  vendorId,
  initialTourStatus = 'all',
}: TourManagementPageProps) {
  const { bookings, updateTourStatus } = useApp()

  const [search, setSearch] = useState('')
  const [destFilter, setDestFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState(initialTourStatus)
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [page, setPage] = useState(1)

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) ?? null,
    [bookings, selectedBookingId],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bookings
      .filter((b) => (!vendorId ? true : b.vendorId === vendorId))
      .filter((b) => {
        const matchesSearch =
          !q ||
          b.id.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.destination.toLowerCase().includes(q) ||
          b.vendorName.toLowerCase().includes(q)
        const matchesDest = destFilter === 'all' || b.destination === destFilter
        const matchesStatus =
          statusFilter === 'all' || b.tourStatus === statusFilter
        const matchesPay =
          paymentFilter === 'all' || b.paymentStatus === paymentFilter
        return matchesSearch && matchesDest && matchesStatus && matchesPay
      })
  }, [bookings, vendorId, search, destFilter, statusFilter, paymentFilter])

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const columns: ColumnDef<TourBooking>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedBookingId(row.id)}
          className="font-mono text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
        >
          {row.id}
        </button>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <span className="font-medium text-[#0F172A]">{row.customerName}</span>
      ),
    },
    {
      key: 'destination',
      header: 'Destination',
      render: (row) => (
        <span className="text-xs text-[#475569]">{row.destination}</span>
      ),
    },
    {
      key: 'travelDate',
      header: 'Travel Date',
      render: (row) => (
        <span className="text-xs text-[#475569] whitespace-nowrap tabular-nums">
          {formatDate(row.tourStartDate)}
        </span>
      ),
    },
    {
      key: 'travellers',
      header: 'Total Travellers',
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
      key: 'paymentStatus',
      header: 'Payment Status',
      render: (row) => <StatusBadge status={row.paymentStatus} showDot />,
    },
    {
      key: 'tourStatus',
      header: 'Tour Status',
      render: (row) => <StatusBadge status={row.tourStatus} showDot />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSelectedBookingId(row.id)}
        >
          <Eye className="h-3.5 w-3.5" />
          Details
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">{title}</h1>
      </div>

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
          <FilterDropdown
            prefixLabel="Destination"
            value={destFilter}
            onChange={(v) => {
              setDestFilter(v)
              setPage(1)
            }}
            options={[
              { label: 'All Destinations', value: 'all' },
              ...DESTINATIONS.map((d) => ({ label: d, value: d })),
            ]}
          />
          <FilterDropdown
            prefixLabel="Tour"
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v)
              setPage(1)
            }}
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Confirmed', value: 'Confirmed' },
              { label: 'Upcoming', value: 'Upcoming' },
              { label: 'Ongoing', value: 'Ongoing' },
              { label: 'Completed', value: 'Completed' },
              { label: 'Cancelled', value: 'Cancelled' },
            ]}
          />
          <FilterDropdown
            prefixLabel="Payment"
            value={paymentFilter}
            onChange={(v) => {
              setPaymentFilter(v)
              setPage(1)
            }}
            options={[
              { label: 'All Payments', value: 'all' },
              { label: 'Paid', value: 'Paid' },
              { label: 'Partial', value: 'Partial' },
              { label: 'Pending', value: 'Pending' },
            ]}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        rowKey={(r) => r.id}
        selectedRowKey={selectedBookingId}
        onResetFilters={() => {
          setSearch('')
          setDestFilter('all')
          setStatusFilter('all')
          setPaymentFilter('all')
          setPage(1)
        }}
        pagination={{
          currentPage: page,
          totalItems: filtered.length,
          pageSize: PAGE_SIZE,
          onPageChange: setPage,
        }}
      />

      <DetailPanel
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBookingId(null)}
        title={selectedBooking ? `${selectedBooking.id} — ${selectedBooking.customerName}` : ''}
        subtitle={selectedBooking?.packageName}
        badge={
          selectedBooking ? (
            <StatusBadge status={selectedBooking.tourStatus} showDot />
          ) : undefined
        }
        footer={
          <Button variant="secondary" onClick={() => setSelectedBookingId(null)}>
            Close Panel
          </Button>
        }
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <div>
                <p className="text-[11px] text-[#64748B]">Booking Value</p>
                <p className="mt-0.5 text-base font-semibold text-[#0F172A] tabular-nums">
                  {formatCurrency(selectedBooking.bookingAmount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Collected Amount</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="text-base font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(selectedBooking.paidAmount)}
                  </span>
                  <StatusBadge status={selectedBooking.paymentStatus} />
                </div>
              </div>
            </div>

            <div className="rounded-[4px] border border-[#E2E8F0] p-3">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Update Tour Execution Status
              </p>
              <Select
                value={selectedBooking.tourStatus}
                onValueChange={(v) => updateTourStatus(selectedBooking.id, v as TourStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Upcoming">Upcoming</SelectItem>
                  <SelectItem value="Ongoing">Ongoing</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-semibold uppercase tracking-wider text-[#64748B]">
                Trip & Logistics Details
              </h4>
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-3 rounded-[4px] border border-[#E2E8F0] p-3">
                <div>
                  <span className="text-[#64748B] block">Destination</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
                    <MapPin className="h-3 w-3 text-[#4338CA]" />
                    {selectedBooking.destination}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Travellers</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
                    <Users className="h-3 w-3 text-[#64748B]" />
                    {selectedBooking.totalTravellers} Guests
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Tour Dates</span>
                  <span className="font-medium text-[#0F172A] tabular-nums">
                    {formatDate(selectedBooking.tourStartDate)} –{' '}
                    {formatDate(selectedBooking.tourEndDate)}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Vendor Partner</span>
                  <span className="font-medium text-[#0F172A]">
                    {selectedBooking.vendorName}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Accommodation</span>
                  <span className="font-medium text-[#0F172A]">
                    {selectedBooking.hotelCategory}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Transport</span>
                  <span className="font-medium text-[#0F172A]">
                    {selectedBooking.transportMode}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                On-Ground Coordinator
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="font-medium text-[#0F172A]">
                  {selectedBooking.coordinatorName}
                </span>
                <span className="inline-flex items-center gap-1 text-[#475569] tabular-nums">
                  <Phone className="h-3 w-3" />
                  {selectedBooking.coordinatorPhone}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-semibold uppercase tracking-wider text-[#64748B]">
                Itinerary Schedule
              </h4>
              <div className="divide-y divide-[#E2E8F0] rounded-[4px] border border-[#E2E8F0]">
                {selectedBooking.itinerarySummary.map((item, idx) => (
                  <div key={idx} className="px-3 py-2 text-[#334155]">
                    {item}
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
