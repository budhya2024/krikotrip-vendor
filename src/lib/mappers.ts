import type { DashboardPeriodValue } from '@/lib/periodFilter'
import { formatDate } from '@/lib/utils'
import type {
  CustomerPaymentStatus,
  PaymentEntryStatus,
  PaymentMethod,
  PaymentPartStatus,
  VendorCollectionPart,
  VendorAccountStatus,
  VendorAvailabilityStatus,
  VendorBooking,
  VendorDashboard,
  VendorDashboardQuery,
  VendorLead,
  VendorLeadDetail,
  VendorLeadNote,
  VendorLeadSource,
  VendorLeadStatus,
  VendorMe,
  VendorMemberRole,
  VendorMemberStatus,
  VendorNotification,
  VendorNotificationCategory,
  VendorPayout,
  VendorPayoutStatus,
  VendorProfile,
  VendorTourStatus,
  VendorTourStatusUpdate,
  VendorTripDuration,
  VendorTripItineraryStyle,
  VendorTripTravelMode,
} from '@/types/api'
import type {
  AppNotification,
  DashboardSummary,
  Lead,
  LeadNote,
  LeadStatus,
  PaymentRecord,
  PaymentStatus,
  PayoutRecordStatus,
  TourBooking,
  TourStatus,
  Vendor,
  VendorAvailability,
  VendorSession,
  VendorStatus,
} from '@/types'

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

const LEAD_STATUS_LABELS: Record<VendorLeadStatus, LeadStatus> = {
  new: 'New',
  accepted: 'Accepted',
  converted: 'Converted',
  rejected: 'Declined',
  taken: 'Taken',
  closed: 'Closed',
  cancelled: 'Cancelled',
  reassigned: 'Reassigned',
}

const OWNED_LEAD_STATUSES: readonly VendorLeadStatus[] = ['accepted', 'converted']

const LEAD_SOURCE_LABELS: Record<VendorLeadSource, string> = {
  website: 'Website',
  callback: 'Callback Request',
  phone: 'Phone',
  other: 'Other',
}

const TRIP_DURATION_LABELS: Record<VendorTripDuration, string> = {
  '3_4_days': '3-4 Days',
  '5_6_days': '5-6 Days',
  '7_8_days': '7-8 Days',
  '8_10_days': '8-10 Days',
}

const TRAVEL_MODE_LABELS: Record<VendorTripTravelMode, string> = {
  flights: 'Flights',
  train: 'Train',
}

const ITINERARY_STYLE_LABELS: Record<VendorTripItineraryStyle, string> = {
  relaxed: 'Relaxed',
  easy: 'Easy',
  balanced: 'Balanced',
  packed: 'Packed',
}

const countOf = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`

const describeTravellerGroups = (lead: VendorLead): string | null => {
  if (lead.adults === null || lead.children === null) return null
  const groups = [
    lead.adults > 0 ? countOf(lead.adults, 'Adult', 'Adults') : null,
    lead.children > 0 ? countOf(lead.children, 'Child', 'Children') : null,
    lead.infants ? countOf(lead.infants, 'Infant', 'Infants') : null,
    lead.seniors ? countOf(lead.seniors, 'Senior', 'Seniors') : null,
  ].filter((group): group is string => group !== null)
  return groups.length > 0 ? groups.join(', ') : null
}

const NOTE_ROLE_LABELS: Record<VendorLeadNote['role'], LeadNote['role']> = {
  operations: 'Operations',
  vendor: 'Vendor',
}

const TOUR_STATUS_LABELS: Record<VendorTourStatus, TourStatus> = {
  upcoming: 'Confirmed',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const TOUR_STATUS_UPDATES: Partial<Record<TourStatus, VendorTourStatusUpdate>> = {
  Ongoing: 'ongoing',
  Completed: 'completed',
}

const CUSTOMER_PAYMENT_LABELS: Record<CustomerPaymentStatus, PaymentStatus> = {
  unpaid: 'Pending',
  partially_paid: 'Partial',
  paid: 'Paid',
  refunded: 'Refunded',
}

const PAYOUT_STATUS_LABELS: Record<VendorPayoutStatus, PayoutRecordStatus> = {
  pending: 'Pending',
  processing: 'Processing',
  paid: 'Settled',
  failed: 'On Hold',
  cancelled: 'Cancelled',
}

const NOTIFICATION_CATEGORY_LABELS: Record<VendorNotificationCategory, AppNotification['category']> = {
  lead: 'Lead',
  booking: 'Booking',
  payment: 'Payment',
  vendor: 'Vendor',
  system: 'System',
}

const VENDOR_STATUS_LABELS: Record<VendorAccountStatus, VendorStatus> = {
  active: 'Active',
  pending_approval: 'Pending Review',
  suspended: 'Suspended',
}

const AVAILABILITY_LABELS: Record<VendorAvailabilityStatus, VendorAvailability> = {
  available: 'Available',
  near_capacity: 'Near Capacity',
  unavailable: 'Unavailable',
}

const MEMBER_ROLE_LABELS: Record<VendorMemberRole, string> = {
  vendor_admin: 'Vendor Admin',
  vendor_manager: 'Vendor Manager',
  staff: 'Staff',
}

const MEMBER_STATUS_LABELS: Record<VendorMemberStatus, string> = {
  invited: 'Invited',
  active: 'Active',
  disabled: 'Disabled',
}

export const MEMBER_ROLES: readonly VendorMemberRole[] = ['vendor_admin', 'vendor_manager', 'staff']

const LEAD_RESPONDER_ROLES: readonly VendorMemberRole[] = ['vendor_admin', 'vendor_manager']

const paiseToRupees = (paise: number | null): number | null =>
  paise === null ? null : paise / 100

const formatPhone = (countryCode: string | null, phone: string | null): string | null => {
  if (!phone) return null
  return countryCode ? `${countryCode} ${phone}` : phone
}

const toDateOnly = (iso: string): string => iso.slice(0, 10)

export const formatDateTime = (iso: string): string =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
    .format(new Date(iso))
    .replace(/\b(am|pm)\b/, (meridiem) => meridiem.toUpperCase())

const pluralize = (count: number, unit: string): string => `${count} ${unit}${count === 1 ? '' : 's'}`

const formatRelativeTime = (iso: string): string => {
  const elapsed = Math.max(0, Date.now() - new Date(iso).getTime())
  if (elapsed < MINUTE_MS) return 'Just now'
  if (elapsed < HOUR_MS) return `${pluralize(Math.floor(elapsed / MINUTE_MS), 'min')} ago`
  if (elapsed < DAY_MS) return `${pluralize(Math.floor(elapsed / HOUR_MS), 'hr')} ago`
  if (elapsed < 2 * DAY_MS) return 'Yesterday'
  return formatDateTime(iso)
}

const formatResponseTime = (minutes: number | null): string => {
  if (minutes === null) return '—'
  if (minutes < 60) return pluralize(Math.round(minutes), 'min')
  return pluralize(Math.round(minutes / 60), 'hr')
}

const mapLeadNote = (note: VendorLeadNote): LeadNote => ({
  id: note.id,
  author: note.authorName,
  role: NOTE_ROLE_LABELS[note.role],
  timestamp: formatDateTime(note.createdAt),
  content: note.body,
})

const mapLead = (lead: VendorLead): Lead => ({
  id: lead.id,
  reference: lead.reference,
  customerName: lead.customerName,
  customerEmail: lead.customerEmail,
  phone: formatPhone(lead.phoneCountryCode, lead.customerPhone),
  originCity: lead.originCity,
  destination: lead.destination,
  travelDate: lead.travelDate,
  returnDate: lead.returnDate,
  travellers: lead.travellers,
  travellerGroups: describeTravellerGroups(lead),
  durationPreference: lead.durationPreference ? TRIP_DURATION_LABELS[lead.durationPreference] : null,
  travelMode: lead.travelMode ? TRAVEL_MODE_LABELS[lead.travelMode] : null,
  itineraryStyle: lead.itineraryStyle ? ITINERARY_STYLE_LABELS[lead.itineraryStyle] : null,
  budget: paiseToRupees(lead.budgetPaise),
  packageType: lead.packageCategory,
  requirements: lead.message,
  assignedDate: lead.assignedAt,
  responseDeadline: lead.responseDeadline,
  status: LEAD_STATUS_LABELS[lead.status],
  isOwner: OWNED_LEAD_STATUSES.includes(lead.status),
  rejectionReason: lead.rejectionReason,
  cancelReason: lead.cancelReason,
  canCancel: lead.canCancel,
  cancelUntil: lead.cancelUntil,
  cancelBlockedReason: lead.cancelBlockedReason,
  createdDate: lead.createdAt,
  source: LEAD_SOURCE_LABELS[lead.source],
  notes: [],
})

export const mapLeads = (leads: VendorLead[]): Lead[] => leads.map(mapLead)

export const mapLeadDetail = (lead: VendorLeadDetail): Lead => ({
  ...mapLead(lead),
  notes: lead.notes.map(mapLeadNote),
})

const mapBooking = (booking: VendorBooking): TourBooking => ({
  id: booking.id,
  reference: booking.reference,
  leadId: booking.leadId,
  customerName: booking.customerName,
  customerEmail: booking.customerEmail,
  customerPhone: `${booking.phoneCountryCode} ${booking.customerPhone}`,
  destination: booking.destination,
  packageName: booking.packageTitle,
  tourStartDate: booking.tourStartDate,
  tourEndDate: booking.tourEndDate,
  totalTravellers: booking.travellers,
  bookingAmount: paiseToRupees(booking.bookingValuePaise),
  paidAmount: booking.payoutPaidPaise / 100,
  paymentStatus: CUSTOMER_PAYMENT_LABELS[booking.customerPaymentStatus],
  tourStatus: TOUR_STATUS_LABELS[booking.tourStatus],
  completionDate: booking.completedAt ? toDateOnly(booking.completedAt) : null,
  hotelCategory: booking.hotelCategory,
  transportMode: booking.transportMode,
  coordinatorName: booking.coordinatorName,
  coordinatorPhone: booking.coordinatorPhone,
  itinerarySummary: booking.itinerarySummary.length > 0 ? booking.itinerarySummary : ['—'],
})

export const mapBookings = (bookings: VendorBooking[]): TourBooking[] => bookings.map(mapBooking)

const mapPayout = (payout: VendorPayout): PaymentRecord => ({
  id: payout.id,
  payoutReference: payout.reference,
  bookingReference: payout.enquiryReference,
  customerName: payout.customerName,
  destination: payout.destination,
  grossAmount: null,
  commissionAmount: null,
  netPayout: payout.amountPaise / 100,
  paymentMethod: null,
  transactionDate: toDateOnly(payout.paidAt ?? payout.createdAt),
  status: PAYOUT_STATUS_LABELS[payout.status],
})

export const mapPayouts = (payouts: VendorPayout[]): PaymentRecord[] => payouts.map(mapPayout)

export const mapNotification = (notification: VendorNotification): AppNotification => ({
  id: notification.id,
  title: notification.title,
  message: notification.message,
  category: NOTIFICATION_CATEGORY_LABELS[notification.category],
  timestamp: formatRelativeTime(notification.createdAt),
  read: notification.read,
})

const mapVendorProfile = (profile: VendorProfile): Vendor => ({
  id: profile.id,
  code: profile.code,
  name: profile.contactPerson,
  businessName: profile.businessName,
  email: profile.email,
  phone: profile.phone,
  city: profile.location,
  destinations: profile.territories.map((territory) => territory.name),
  assignedLeads: profile.assignedLeads,
  activeCapacity: profile.activeBookings,
  maxCapacity: profile.maxActiveBookings,
  completedTours: profile.completedTours,
  rating: profile.ratingAvg,
  responseSla: formatResponseTime(profile.averageResponseMinutes),
  status: VENDOR_STATUS_LABELS[profile.status],
  availability: AVAILABILITY_LABELS[profile.availability],
  joinedDate: profile.joinedAt,
  gstNumber: profile.gstNumber,
  commissionRate: profile.commissionPercent,
})

export const mapSession = ({ member, vendor }: VendorMe): VendorSession => ({
  member: {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
  },
  vendor: mapVendorProfile(vendor),
  canRespondToLeads: LEAD_RESPONDER_ROLES.includes(member.role),
  canManageProfile: member.role === 'vendor_admin',
})

export const toTourStatusUpdate = (status: string): VendorTourStatusUpdate | null => {
  const match = Object.entries(TOUR_STATUS_UPDATES).find(([label]) => label === status)
  return match?.[1] ?? null
}

export const isSettableTourStatus = (status: TourStatus): boolean =>
  TOUR_STATUS_UPDATES[status] !== undefined

export const toDashboardQuery = (value: DashboardPeriodValue): VendorDashboardQuery => {
  if (value.mode === 'year' && value.year === 'all') return { period: 'all' }
  return {
    period: value.mode === 'custom' ? 'all' : value.mode,
    from: value.from || undefined,
    to: value.to || undefined,
  }
}

export const mapDashboard = (dashboard: VendorDashboard): DashboardSummary => ({
  leads: dashboard.leads,
  tours: dashboard.tours,
  recentLeads: {
    all: mapLeads(dashboard.recentLeads.all),
    new: mapLeads(dashboard.recentLeads.new),
    accepted: mapLeads(dashboard.recentLeads.accepted),
    rejected: mapLeads(dashboard.recentLeads.rejected),
  },
  recentCompletedTours: mapBookings(dashboard.recentCompletedTours),
})

export const formatMemberRole = (role: VendorMemberRole): string => MEMBER_ROLE_LABELS[role]

const MEMBER_ROLE_DESCRIPTIONS: Record<VendorMemberRole, string> = {
  vendor_admin: 'Can do everything, including the business profile and adding or removing team members.',
  vendor_manager: 'Handles leads, bookings and customer payments. Cannot manage the team.',
  staff: 'Can view leads and bookings only.',
}

export const describeMemberRole = (role: VendorMemberRole): string => MEMBER_ROLE_DESCRIPTIONS[role]

export const formatMemberStatus = (status: VendorMemberStatus): string => MEMBER_STATUS_LABELS[status]

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  upi: 'UPI',
  bank_transfer: 'Bank Transfer',
  card: 'Card',
  cheque: 'Cheque',
  other: 'Other',
}

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  'cash',
  'upi',
  'bank_transfer',
  'card',
  'cheque',
  'other',
]

const PAYMENT_ENTRY_STATUS_LABELS: Record<PaymentEntryStatus, string> = {
  pending: 'Awaiting KrikoTrip confirmation',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
  void: 'Void',
}

const PAYMENT_PART_STATUS_LABELS: Record<PaymentPartStatus, string> = {
  paid: 'Paid',
  partly_paid: 'Partly Paid',
  overdue: 'Overdue',
  due: 'Due',
  upcoming: 'Upcoming',
}

export const formatPaymentMethod = (method: PaymentMethod): string => PAYMENT_METHOD_LABELS[method]

export const formatPaymentEntryStatus = (status: PaymentEntryStatus): string =>
  PAYMENT_ENTRY_STATUS_LABELS[status]

export const formatPaymentPartStatus = (status: PaymentPartStatus): string =>
  PAYMENT_PART_STATUS_LABELS[status]

export const formatPaymentPartDue = (part: Pick<VendorCollectionPart, 'dueOn' | 'dueDate'>): string => {
  switch (part.dueOn) {
    case 'trip_start':
      return 'At trip start'
    case 'trip_end':
      return 'At trip end'
    case 'date':
      return formatDate(part.dueDate)
  }
}
