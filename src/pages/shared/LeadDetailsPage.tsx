import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Ban,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react'
import {
  useAddLeadNote,
  useCancelLead,
  useConvertLead,
  useRespondToLead,
  useVendorLead,
} from '@/api/leads'
import { useApp, useSession } from '@/context/useApp'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { toUserMessage } from '@/lib/api-error'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { ReasonDialog } from '@/components/shared/ReasonDialog'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label, Textarea } from '@/components/ui/input'
import type { LeadStatus } from '@/types'

const MIN_REASON_LENGTH = 5
const MAX_REASON_LENGTH = 500

const INACTIVE_LEAD_MESSAGES: Partial<Record<LeadStatus, string>> = {
  Taken: 'Another partner accepted this lead first, so it is no longer open to you.',
  Closed: 'This lead is closed and no longer open to you.',
  Reassigned: 'KrikoTrip has moved this trip to another partner.',
  Cancelled: 'You cancelled this trip and handed it back to KrikoTrip.',
}

type LeadDialog = 'reject' | 'cancel'

interface LeadReasonBannerProps {
  label: string
  reason: string
}

function LeadReasonBanner({ label, reason }: LeadReasonBannerProps) {
  return (
    <div className="rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]">
      <span className="font-semibold">{label}: </span>
      {reason}
    </div>
  )
}

export function LeadDetailsPage() {
  const { selectedLeadId, setVendorNav } = useApp()
  const { vendor: activeVendor, canRespondToLeads } = useSession()
  const leadQuery = useVendorLead(selectedLeadId)
  const respondToLead = useRespondToLead()
  const convertLead = useConvertLead()
  const cancelLead = useCancelLead()
  const addLeadNote = useAddLeadNote()

  const [noteInput, setNoteInput] = useState('')
  const [openDialog, setOpenDialog] = useState<LeadDialog | null>(null)
  const { notice, showNotice, showError } = useTimedNotice()

  const handleBack = () => {
    setVendorNav('new-leads')
  }

  if (!selectedLeadId) {
    return (
      <EmptyState
        title="No lead selected"
        description="Select a lead from your lead lists to view its details."
        actionLabel="Back to New Leads"
        onAction={handleBack}
      />
    )
  }

  if (leadQuery.isPending) {
    return <LoadingState title="Loading lead details" />
  }

  const lead = leadQuery.data

  if (!lead) {
    return <ErrorState error={leadQuery.error} onRetry={() => void leadQuery.refetch()} />
  }

  const canRespond = canRespondToLeads && !respondToLead.isPending
  const inactiveLeadMessage = INACTIVE_LEAD_MESSAGES[lead.status]
  const closeDialog = () => setOpenDialog(null)

  const handleAccept = () => {
    respondToLead.mutate(
      { leadId: lead.id, decision: 'accepted' },
      {
        onSuccess: () => showNotice('info', `Lead ${lead.reference} marked as Accepted.`),
        onError: showError,
      },
    )
  }

  const handleRejectSubmit = (reason: string) => {
    respondToLead.mutate(
      { leadId: lead.id, decision: 'declined', note: reason },
      {
        onSuccess: () => {
          closeDialog()
          showNotice('info', `Lead ${lead.reference} marked as Declined.`)
        },
        onError: (error) => {
          closeDialog()
          showError(error)
        },
      },
    )
  }

  const handleCancelSubmit = (reason: string) => {
    cancelLead.mutate(
      { leadId: lead.id, reason },
      {
        onSuccess: () => {
          closeDialog()
          showNotice('info', `Trip ${lead.reference} cancelled. KrikoTrip has been notified.`)
        },
        onError: (error) => {
          closeDialog()
          showError(error)
        },
      },
    )
  }

  const handleConvert = () => {
    convertLead.mutate(
      { leadId: lead.id },
      {
        onSuccess: () => setVendorNav('my-bookings'),
        onError: showError,
      },
    )
  }

  const handleAddNote = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const body = noteInput.trim()
    if (!body) return
    addLeadNote.mutate(
      { leadId: lead.id, body },
      {
        onSuccess: () => setNoteInput(''),
        onError: showError,
      },
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button variant="secondary" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
                {lead.customerName ? `${lead.reference} — ${lead.customerName}` : lead.reference}
              </h1>
              <StatusBadge status={lead.status} showDot />
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Source: {lead.source} • Received on {formatDate(lead.createdDate)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lead.status === 'New' && (
            <>
              <Button
                variant="destructive-outline"
                disabled={!canRespond}
                onClick={() => setOpenDialog('reject')}
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject Lead
              </Button>
              <Button
                variant="success"
                disabled={!canRespond}
                onClick={handleAccept}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Accept Lead
              </Button>
            </>
          )}
          {lead.isOwner && lead.canCancel && (
            <Button
              variant="destructive-outline"
              disabled={!canRespondToLeads || cancelLead.isPending}
              onClick={() => setOpenDialog('cancel')}
            >
              <Ban className="h-3.5 w-3.5" />
              Cancel Trip
            </Button>
          )}
          {lead.status === 'Accepted' && (
            <Button
              disabled={!canRespondToLeads || convertLead.isPending}
              onClick={handleConvert}
            >
              <Briefcase className="h-3.5 w-3.5" />
              Convert to Booking
            </Button>
          )}
        </div>
      </div>

      {leadQuery.isError && <ActionNotice tone="error" message={toUserMessage(leadQuery.error)} />}

      {notice && <ActionNotice tone={notice.tone} message={notice.message} />}

      {inactiveLeadMessage && <ActionNotice tone="info" message={inactiveLeadMessage} />}

      {lead.isOwner && lead.cancelBlockedReason && (
        <ActionNotice tone="info" message={lead.cancelBlockedReason} />
      )}

      {lead.status === 'Declined' && lead.rejectionReason && (
        <LeadReasonBanner label="Decline Reason" reason={lead.rejectionReason} />
      )}

      {lead.status === 'Cancelled' && lead.cancelReason && (
        <LeadReasonBanner label="Cancellation Reason" reason={lead.cancelReason} />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              {lead.isOwner && (
                <div>
                  <span className="text-[#64748B] block">Full Name</span>
                  <span className="font-semibold text-[#0F172A]">{lead.customerName ?? '—'}</span>
                </div>
              )}
              <div>
                <span className="text-[#64748B] block">Origin City</span>
                <span className="font-medium text-[#0F172A]">{lead.originCity ?? '—'}</span>
              </div>
              {lead.isOwner ? (
                <>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#64748B]" />
                    <span className="font-medium text-[#0F172A] tabular-nums">{lead.phone ?? '—'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#64748B]" />
                    <span className="text-[#334155]">{lead.customerEmail ?? '—'}</span>
                  </div>
                </>
              ) : (
                <p className="rounded-[4px] border border-dashed border-[#CBD5E1] p-3 text-[#64748B] sm:col-span-2">
                  Guest contact details appear after you accept this lead.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Trip Specifications & Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:grid-cols-4">
                <div>
                  <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                    <MapPin className="h-3 w-3 text-[#4338CA]" /> Destination
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[#0F172A]">
                    {lead.destination ?? '—'}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Calendar className="h-3 w-3 text-[#64748B]" /> Travel Dates
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-[#0F172A] tabular-nums">
                    {formatDate(lead.travelDate)} – {formatDate(lead.returnDate)}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Users className="h-3 w-3 text-[#64748B]" /> Travellers
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-[#0F172A] tabular-nums">
                    {lead.travellerGroups ?? `${lead.travellers} Travellers`}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Wallet className="h-3 w-3 text-[#64748B]" /> Budget
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(lead.budget)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-[4px] border border-[#E2E8F0] p-3 sm:grid-cols-3">
                {[
                  { label: 'Duration', value: lead.durationPreference },
                  { label: 'Travel Mode', value: lead.travelMode },
                  { label: 'Itinerary Style', value: lead.itineraryStyle },
                ].map((preference) => (
                  <div key={preference.label}>
                    <span className="block text-[11px] text-[#64748B]">{preference.label}</span>
                    <span className="mt-0.5 block text-xs font-medium text-[#0F172A]">{preference.value ?? '—'}</span>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Package Tier & Special Requirements
                </h4>
                <div className="mt-1.5 rounded-[4px] border border-[#E2E8F0] p-3 text-xs leading-relaxed text-[#334155]">
                  <span className="mb-1 inline-block rounded-[4px] border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-medium text-[#3730A3]">
                    {lead.packageType ? `${lead.packageType} Package` : '—'}
                  </span>
                  <p className="mt-1.5">{lead.requirements ?? '—'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-3 text-xs sm:grid-cols-3">
                {lead.isOwner && (
                  <div>
                    <span className="text-[#64748B] block">Assigned Agency</span>
                    <span className="font-medium text-[#0F172A]">
                      {activeVendor.businessName}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-[#64748B] block">
                    {lead.isOwner ? 'Assigned Date' : 'Offered On'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F172A] tabular-nums">
                    <Clock className="h-3 w-3 text-[#64748B]" />
                    {lead.assignedDate ? formatDate(lead.assignedDate) : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Response Deadline</span>
                  <span className="font-medium text-[#0F172A] tabular-nums">
                    {lead.responseDeadline ? formatDate(lead.responseDeadline) : '—'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Vendor Notes & Follow-ups</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between space-y-4">
              {lead.isOwner ? (
                <form onSubmit={handleAddNote} className="space-y-2.5">
                  <Label htmlFor="lead-note">Add Note</Label>
                  <Textarea
                    id="lead-note"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add follow-up notes, hotel quotes, flight options, or customer feedback..."
                    className="min-h-[84px]"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!noteInput.trim() || addLeadNote.isPending}
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      Add Note
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="rounded-[4px] border border-dashed border-[#CBD5E1] p-3 text-xs text-[#64748B]">
                  Only the partner handling this trip can add notes.
                </p>
              )}

              <div className="flex-1 space-y-2.5 border-t border-[#E2E8F0] pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Activity Log ({lead.notes.length})
                </p>
                {lead.notes.length === 0 ? (
                  <p className="rounded-[4px] border border-dashed border-[#CBD5E1] p-4 text-center text-xs text-[#94A3B8]">
                    No notes logged for this enquiry yet.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {lead.notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#0F172A]">
                            {note.author}{' '}
                            <span className="font-normal text-[#64748B]">
                              ({note.role})
                            </span>
                          </span>
                          <span className="text-[10.5px] text-[#94A3B8] tabular-nums">
                            {note.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-[#334155] leading-relaxed">
                          {note.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {openDialog === 'reject' && (
        <ReasonDialog
          title={`Reject Lead (${lead.reference})`}
          description="Provide a brief reason so the enquiry can be reassigned without delay."
          fieldId="reject-reason"
          fieldLabel="Reason for rejection *"
          placeholder="e.g. Requested boutique hotels sold out for peak holiday dates..."
          confirmLabel="Confirm Reject"
          minLength={MIN_REASON_LENGTH}
          maxLength={MAX_REASON_LENGTH}
          isPending={respondToLead.isPending}
          onSubmit={handleRejectSubmit}
          onClose={closeDialog}
        />
      )}

      {openDialog === 'cancel' && (
        <ReasonDialog
          title={`Cancel Trip (${lead.reference})`}
          description="KrikoTrip will look for another partner for this trip. Tell us why you are cancelling."
          fieldId="cancel-reason"
          fieldLabel="Reason for cancelling *"
          placeholder="e.g. Our team is no longer available for these travel dates..."
          confirmLabel="Confirm Cancel"
          minLength={MIN_REASON_LENGTH}
          maxLength={MAX_REASON_LENGTH}
          isPending={cancelLead.isPending}
          onSubmit={handleCancelSubmit}
          onClose={closeDialog}
        />
      )}
    </div>
  )
}
