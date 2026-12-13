import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Compass,
  Inbox,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useVendorDashboard } from '@/api/vendor'
import { useApp } from '@/context/useApp'
import { toDashboardQuery } from '@/lib/mappers'
import { type DashboardPeriodValue } from '@/lib/periodFilter'
import { toUserMessage } from '@/lib/api-error'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { ChartCard } from '@/components/shared/ChartCard'
import { DashboardPeriodFilter } from '@/components/shared/DashboardPeriodFilter'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { LoadingState } from '@/components/shared/QueryState'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import type { Lead, TourBooking } from '@/types'

const DEFAULT_PERIOD: DashboardPeriodValue = {
  mode: 'year',
  year: 2026,
  monthIndex: 11,
  from: '2026-01-01',
  to: '2026-12-31',
}

type LeadQuickFilter = 'all' | 'accepted' | 'rejected' | 'new'

const NO_LEADS: Lead[] = []
const NO_BOOKINGS: TourBooking[] = []

export function VendorDashboardPage() {
  const { theme, setVendorNav, openLeadDetails } = useApp()

  const isDark = theme === 'dark'
  const [period, setPeriod] = useState<DashboardPeriodValue>(DEFAULT_PERIOD)
  const [leadFilter, setLeadFilter] = useState<LeadQuickFilter>('all')

  const dashboardQuery = useVendorDashboard(toDashboardQuery(period))
  const dashboard = dashboardQuery.data

  const displayedLeads = dashboard?.recentLeads[leadFilter] ?? NO_LEADS
  const filteredCompletedTours = dashboard?.recentCompletedTours ?? NO_BOOKINGS

  const leadCounts = dashboard?.leads
  const tourCounts = dashboard?.tours

  const newLeadsCount = leadCounts?.new ?? 0
  const totalReceived = leadCounts?.total ?? 0
  const acceptedOnlyCount = leadCounts?.accepted ?? 0
  const convertedLeadsCount = leadCounts?.converted ?? 0
  const acceptedLeadsCount = acceptedOnlyCount + convertedLeadsCount
  const rejectedLeadsCount = leadCounts?.rejected ?? 0
  const ongoingToursCount = tourCounts?.ongoing ?? 0
  const completedToursCount = tourCounts?.completed ?? 0
  const confirmedToursCount = tourCounts?.upcoming ?? 0
  const displayCount = (count: number): number | string => (dashboard ? count : '—')

  const leadCircleData = useMemo(() => {
    const items = [
      {
        name: 'Accepted Leads',
        value: acceptedOnlyCount,
        color: isDark ? '#6366F1' : '#4338CA',
      },
      {
        name: 'Converted',
        value: convertedLeadsCount,
        color: isDark ? '#10B981' : '#059669',
      },
      {
        name: 'Rejected Leads',
        value: rejectedLeadsCount,
        color: isDark ? '#F87171' : '#DC2626',
      },
      {
        name: 'New Leads',
        value: newLeadsCount,
        color: isDark ? '#F59E0B' : '#D97706',
      },
    ]
    return items.filter((i) => i.value > 0)
  }, [acceptedOnlyCount, convertedLeadsCount, rejectedLeadsCount, newLeadsCount, isDark])

  const leadCircleTotal = leadCircleData.reduce((sum, i) => sum + i.value, 0)

  const tourCircleData = useMemo(() => {
    const items = [
      {
        name: 'Completed Tours',
        value: completedToursCount,
        color: isDark ? '#10B981' : '#059669',
      },
      {
        name: 'Ongoing Tours',
        value: ongoingToursCount,
        color: isDark ? '#F59E0B' : '#D97706',
      },
      {
        name: 'Confirmed & Upcoming',
        value: confirmedToursCount,
        color: isDark ? '#6366F1' : '#4338CA',
      },
    ]
    return items.filter((i) => i.value > 0)
  }, [completedToursCount, ongoingToursCount, confirmedToursCount, isDark])

  const tourCircleTotal = tourCircleData.reduce((sum, i) => sum + i.value, 0)

  const leadCols: ColumnDef<Lead>[] = [
    {
      key: 'id',
      header: 'Lead ID',
      render: (row) => (
        <button
          type="button"
          onClick={() => openLeadDetails(row.id)}
          className="font-mono text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
        >
          {row.reference}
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
        <span className="text-xs text-[#475569]">{row.destination ?? '—'}</span>
      ),
    },
    {
      key: 'budget',
      header: 'Budget',
      align: 'right',
      render: (row) => (
        <span className="font-medium whitespace-nowrap tabular-nums">
          {formatCurrency(row.budget)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} showDot />,
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openLeadDetails(row.id)}
        >
          View
        </Button>
      ),
    },
  ]

  const completedTourCols: ColumnDef<TourBooking>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#0F172A]">{row.reference}</span>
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
        <span className="text-xs text-[#475569]">{row.destination ?? '—'}</span>
      ),
    },
    {
      key: 'completionDate',
      header: 'Date',
      render: (row) => (
        <span className="text-xs text-[#475569] whitespace-nowrap tabular-nums">
          {formatDate(row.completionDate ?? row.tourEndDate)}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (
        <span className="font-medium whitespace-nowrap tabular-nums">
          {formatCurrency(row.bookingAmount)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (row) => <StatusBadge status={row.paymentStatus} showDot />,
    },
  ]

  return (
    <div className="space-y-4">
      {/* Simple Header + Filter Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
          Dashboard
        </h1>

        <DashboardPeriodFilter value={period} onChange={setPeriod} />
      </div>

      {dashboardQuery.isError && (
        <ActionNotice tone="error" message={toUserMessage(dashboardQuery.error)} />
      )}

      {/* 6 KPI Statistic Cards (Clean, No Extra Subtitles) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 xl:grid-cols-6">
        <StatCard
          label="Total Leads"
          value={displayCount(totalReceived)}
          icon={Users}
          accent="indigo"
          onClick={() => setVendorNav('new-leads')}
        />
        <StatCard
          label="New Leads"
          value={displayCount(newLeadsCount)}
          icon={Inbox}
          accent="amber"
          onClick={() => setVendorNav('new-leads')}
        />
        <StatCard
          label="Accepted Leads"
          value={displayCount(acceptedLeadsCount)}
          icon={UserCheck}
          accent="emerald"
          onClick={() => setVendorNav('accepted-leads')}
        />
        <StatCard
          label="Rejected Leads"
          value={displayCount(rejectedLeadsCount)}
          icon={XCircle}
          accent="rose"
          onClick={() => setVendorNav('rejected-leads')}
        />
        <StatCard
          label="Ongoing Tours"
          value={displayCount(ongoingToursCount)}
          icon={Compass}
          accent="sky"
          onClick={() => setVendorNav('ongoing-tours')}
        />
        <StatCard
          label="Completed Tours"
          value={displayCount(completedToursCount)}
          icon={CheckCircle2}
          accent="emerald"
          onClick={() => setVendorNav('completed-tours')}
        />
      </div>

      {/* Circle Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Lead Status Distribution">
          {dashboardQuery.isPending ? (
            <LoadingState title="Loading lead data" className="h-[220px]" />
          ) : leadCircleTotal === 0 ? (
            <div className="flex h-[220px] flex-col items-center justify-center rounded-[4px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center p-4">
              <p className="text-xs text-[#64748B]">No lead data in range</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => setPeriod(DEFAULT_PERIOD)}
              >
                Reset
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4 min-h-[220px]">
              <div className="relative h-[184px] w-[184px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadCircleData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={2}
                      stroke={isDark ? '#111827' : '#FFFFFF'}
                      strokeWidth={2}
                    >
                      {leadCircleData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '4px',
                        border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                        backgroundColor: isDark ? '#111827' : '#FFFFFF',
                        color: isDark ? '#F1F5F9' : '#0F172A',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-semibold text-[#0F172A] tabular-nums leading-none">
                    {leadCircleTotal}
                  </span>
                  <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                    Leads
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-1.5">
                {leadCircleData.map((item) => {
                  const pct = Math.round((item.value / leadCircleTotal) * 100)
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-2 rounded-[4px] border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium text-[#0F172A] truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="font-semibold text-[#0F172A]">{item.value}</span>
                        <span className="text-[11px] text-[#64748B] w-8 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Tour Execution & Completion">
          {dashboardQuery.isPending ? (
            <LoadingState title="Loading tour data" className="h-[220px]" />
          ) : tourCircleTotal === 0 ? (
            <div className="flex h-[220px] flex-col items-center justify-center rounded-[4px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center p-4">
              <p className="text-xs text-[#64748B]">No tour data in range</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => setPeriod(DEFAULT_PERIOD)}
              >
                Reset
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4 min-h-[220px]">
              <div className="relative h-[184px] w-[184px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={tourCircleData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={2}
                      stroke={isDark ? '#111827' : '#FFFFFF'}
                      strokeWidth={2}
                    >
                      {tourCircleData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '4px',
                        border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
                        backgroundColor: isDark ? '#111827' : '#FFFFFF',
                        color: isDark ? '#F1F5F9' : '#0F172A',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-semibold text-[#0F172A] tabular-nums leading-none">
                    {tourCircleTotal}
                  </span>
                  <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                    Tours
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-1.5">
                {tourCircleData.map((item) => {
                  const pct = Math.round((item.value / tourCircleTotal) * 100)
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-2 rounded-[4px] border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium text-[#0F172A] truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="font-semibold text-[#0F172A]">{item.value}</span>
                        <span className="text-[11px] text-[#64748B] w-8 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Bottom Tables: Leads + Completed Tours */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <CardTitle>Recent Leads</CardTitle>

            <div className="inline-flex flex-wrap items-center rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'accepted', label: 'Accepted' },
                  { key: 'rejected', label: 'Rejected' },
                  { key: 'new', label: 'New' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setLeadFilter(tab.key)}
                  className={cn(
                    'rounded-[4px] px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    leadFilter === tab.key
                      ? 'bg-[#4338CA] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <DataTable
            columns={leadCols}
            data={displayedLeads.slice(0, 5)}
            rowKey={(r) => r.id}
            compact
            emptyTitle={dashboardQuery.isPending ? 'Loading leads' : 'No matching leads'}
            emptyDescription="Try changing the lead tab or date filter."
            onResetFilters={() => {
              setLeadFilter('all')
              setPeriod(DEFAULT_PERIOD)
            }}
            className="border-0 rounded-none shadow-none"
          />
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex-wrap gap-2">
            <CardTitle>Completed Tours</CardTitle>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setVendorNav('completed-tours')}
            >
              View All
            </Button>
          </CardHeader>

          <DataTable
            columns={completedTourCols}
            data={filteredCompletedTours.slice(0, 5)}
            rowKey={(r) => r.id}
            compact
            emptyTitle={dashboardQuery.isPending ? 'Loading completed tours' : 'No completed tours'}
            emptyDescription="Try adjusting your date filter."
            onResetFilters={() => setPeriod(DEFAULT_PERIOD)}
            className="border-0 rounded-none shadow-none"
          />
        </Card>
      </div>
    </div>
  )
}
