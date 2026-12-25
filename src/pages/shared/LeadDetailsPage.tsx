import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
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
  useConvertLead,
  useRespondToLead,
  useVendorLead,
} from '@/api/leads'
import { useApp, useSession } from '@/context/useApp'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label, Textarea } from '@/components/ui/input'

const MIN_REJECT_REASON_LENGTH = 5
const MAX_REJECT_REASON_LENGTH = 500

export function LeadDetailsPage() {
  const { selectedLeadId, setVendorNav } = useApp()
  const { vendor: activeVendor, canRespondToLeads } = useSession()
  const leadQuery = useVendorLead(selectedLeadId)
  const respondToLead = useRespondToLead()
  const convertLead = useConvertLead()
  const addLeadNote = useAddLeadNote()

  const [noteInput, setNoteInput] = useState('')
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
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

  if (leadQuery.isError) {
    return <ErrorState error={leadQuery.error} onRetry={() => void leadQuery.refetch()} />
  }

  const lead = leadQuery.data
  const canRespond = canRespondToLeads && lead.status === 'Assigned' && !respondToLead.isPending

  const handleAccept = () => {
    respondToLead.mutate(
      { leadId: lead.id, decision: 'accepted' },
      {
        onSuccess: () => showNotice('info', `Lead ${lead.reference} marked as Accepted.`),
        onError: showError,
      },
    )
  }

  const handleRejectSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const reason = rejectReason.trim()
    if (reason.length < MIN_REJECT_REASON_LENGTH) return
    respondToLead.mutate(
      { leadId: lead.id, decision: 'declined', note: reason },
      {
        onSuccess: () => {
          setRejectOpen(false)
          setRejectReason('')
          showNotice('info', `Lead ${lead.reference} marked as Rejected.`)
        },
        onError: (error) => {
          setRejectOpen(false)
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
      {/* Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button variant="secondary" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
                {lead.reference} — {lead.customerName}
              </h1>
              <StatusBadge status={lead.status} showDot />
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Source: {lead.source} • Received on {formatDate(lead.createdDate)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="destructive-outline"
            disabled={!canRespond}
            onClick={() => setRejectOpen(true)}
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

      {notice && <ActionNotice tone={notice.tone} message={notice.message} />}

      {lead.status === 'Rejected' && lead.rejectionReason && (
        <div className="rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]">
          <span className="font-semibold">Rejection Reason: </span>
          {lead.rejectionReason}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Column: Customer & Trip Details */}
        <div className="space-y-4 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <span className="text-[#64748B] block">Full Name</span>
                <span className="font-semibold text-[#0F172A]">{lead.customerName}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Origin City</span>
                <span className="font-medium text-[#0F172A]">{lead.originCity ?? '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#64748B]" />
                <span className="font-medium text-[#0F172A] tabular-nums">{lead.phone ?? '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#64748B]" />
                <span className="text-[#334155]">{lead.customerEmail ?? '—'}</span>
              </div>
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
                <div>
                  <span className="text-[#64748B] block">Assigned Agency</span>
                  <span className="font-medium text-[#0F172A]">
                    {activeVendor.businessName}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Assigned Date</span>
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

        {/* Right Column: Add Notes Section */}
        <div className="lg:col-span-5">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Vendor Notes & Follow-ups</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between space-y-4">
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

      {/* Reject Reason Modal */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Lead ({lead.reference})</DialogTitle>
            <DialogDescription>
              Provide a brief reason so the enquiry can be reassigned without delay.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit}>
            <DialogBody>
              <Label htmlFor="reject-reason">Reason for rejection *</Label>
              <Textarea
                id="reject-reason"
                required
                minLength={MIN_REJECT_REASON_LENGTH}
                maxLength={MAX_REJECT_REASON_LENGTH}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Requested boutique hotels sold out for peak holiday dates..."
              />
            </DialogBody>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRejectOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={respondToLead.isPending}>
                Confirm Reject
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
