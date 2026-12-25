import { useMemo, useState } from 'react'
import { Briefcase, CheckCircle2, Eye, XCircle } from 'lucide-react'
import { useConvertLead, useRespondToLead, useVendorLeads } from '@/api/leads'
import { useApp, useSession } from '@/context/useApp'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { toUserMessage } from '@/lib/api-error'
import { formatCurrency, formatDate, includesQuery } from '@/lib/utils'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { LeadCustomerName } from '@/components/shared/LeadCustomerName'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { SearchBar } from '@/components/shared/SearchBar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Lead } from '@/types'
import type { VendorLeadStatus } from '@/types/api'

interface VendorLeadsPageProps {
  mode: 'new' | 'accepted' | 'closed'
}

const MODE_META: Record<
  VendorLeadsPageProps['mode'],
  { title: string; subtitle: string; statuses: readonly VendorLeadStatus[] }
> = {
  new: {
    title: 'New Leads',
    subtitle: 'Newly assigned customer travel enquiries awaiting your acceptance or decline.',
    statuses: ['new'],
  },
  accepted: {
    title: 'Accepted Leads',
    subtitle: 'Leads accepted by your desk currently in quoting or converted to bookings.',
    statuses: ['accepted', 'converted'],
  },
  closed: {
    title: 'Closed Leads',
    subtitle: 'Leads you declined or cancelled, and leads that closed or went to another partner.',
    statuses: ['rejected', 'taken', 'closed', 'cancelled', 'reassigned'],
  },
}

const QUICK_REJECT_REASON = 'Capacity unavailable for selected dates.'
const NO_LEADS: Lead[] = []

export function VendorLeadsPage({ mode }: VendorLeadsPageProps) {
  const { openLeadDetails, setVendorNav } = useApp()
  const { canRespondToLeads } = useSession()
  const [search, setSearch] = useState('')
  const { notice, showNotice, showError } = useTimedNotice()

  const meta = MODE_META[mode]
  const leadsQuery = useVendorLeads(meta.statuses)
  const respondToLead = useRespondToLead()
  const convertLead = useConvertLead()
  const leads = leadsQuery.data ?? NO_LEADS
  const isMutating = respondToLead.isPending || convertLead.isPending

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter(
      (l) =>
        !q ||
        includesQuery(l.reference, q) ||
        includesQuery(l.customerName, q) ||
        includesQuery(l.destination, q),
    )
  }, [leads, search])

  const acceptLead = (lead: Lead) => {
    respondToLead.mutate(
      { leadId: lead.id, decision: 'accepted' },
      {
        onSuccess: () => showNotice('info', `Lead ${lead.reference} marked as Accepted.`),
        onError: showError,
      },
    )
  }

  const rejectLead = (lead: Lead) => {
    respondToLead.mutate(
      { leadId: lead.id, decision: 'declined', note: QUICK_REJECT_REASON },
      {
        onSuccess: () => showNotice('info', `Lead ${lead.reference} marked as Declined.`),
        onError: showError,
      },
    )
  }

  const convertLeadToBooking = (lead: Lead) => {
    convertLead.mutate(
      { leadId: lead.id },
      {
        onSuccess: () => setVendorNav('my-bookings'),
        onError: showError,
      },
    )
  }

  const columns: ColumnDef<Lead>[] = [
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
      render: (row) => <LeadCustomerName name={row.customerName} />,
    },
    {
      key: 'destination',
      header: 'Destination',
      render: (row) => (
        <span className="text-xs text-[#475569]">{row.destination ?? '—'}</span>
      ),
    },
    {
      key: 'travelDate',
      header: 'Travel Date',
      render: (row) => (
        <span className="text-xs text-[#475569] tabular-nums">
          {formatDate(row.travelDate)}
        </span>
      ),
    },
    {
      key: 'travellers',
      header: 'Pax',
      align: 'center',
      render: (row) => <span className="tabular-nums">{row.travellers}</span>,
    },
    {
      key: 'budget',
      header: 'Budget',
      align: 'right',
      render: (row) => (
        <span className="font-medium text-[#0F172A] tabular-nums">
          {formatCurrency(row.budget)}
        </span>
      ),
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums">
          {row.responseDeadline ? formatDate(row.responseDeadline) : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} showDot />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          {row.status === 'New' && (
            <>
              <Button
                size="sm"
                variant="success"
                disabled={!canRespondToLeads || isMutating}
                onClick={() => acceptLead(row)}
              >
                <CheckCircle2 className="h-3 w-3" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]"
                disabled={!canRespondToLeads || isMutating}
                onClick={() => rejectLead(row)}
              >
                <XCircle className="h-3 w-3" />
                Reject
              </Button>
            </>
          )}
          {row.status === 'Accepted' && (
            <Button
              size="sm"
              disabled={!canRespondToLeads || isMutating}
              onClick={() => convertLeadToBooking(row)}
            >
              <Briefcase className="h-3 w-3" />
              Book
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openLeadDetails(row.id)}
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
          {meta.title}
        </h1>
      </div>

      <div className="flex items-center justify-between rounded-[4px] border border-[#E2E8F0] bg-white p-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search lead ID, customer, destination..."
        />
        <span className="text-xs text-[#64748B] tabular-nums">
          {filtered.length} lead{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {leadsQuery.isError && leadsQuery.data && (
        <ActionNotice tone="error" message={toUserMessage(leadsQuery.error)} />
      )}

      {notice && <ActionNotice tone={notice.tone} message={notice.message} />}

      {leadsQuery.isPending ? (
        <LoadingState title="Loading leads" />
      ) : leadsQuery.isError && !leadsQuery.data ? (
        <ErrorState error={leadsQuery.error} onRetry={() => void leadsQuery.refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(r) => r.id}
          emptyTitle="No leads in this view"
          emptyDescription="When leads match this status for your vendor desk, they will appear here."
          onResetFilters={search ? () => setSearch('') : undefined}
        />
      )}
    </div>
  )
}
