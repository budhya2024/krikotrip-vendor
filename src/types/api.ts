export interface PageMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiEnvelope<TData, TMeta = undefined> {
  data: TData
  meta: TMeta
}

export interface AuthUser {
  id: string
  email: string
  name: string
  image: string | null
  emailVerified: boolean
  hasPassword: boolean
}

export type VendorMemberRole = 'vendor_admin' | 'vendor_manager' | 'staff'
export type VendorMemberStatus = 'invited' | 'active' | 'disabled'
export type VendorAccountStatus = 'active' | 'pending_approval' | 'suspended'
export type VendorAvailabilityStatus = 'available' | 'near_capacity' | 'unavailable'
export type VendorAvailabilitySetting = 'available' | 'unavailable'

export interface VendorTerritory {
  id: string
  name: string
  slug: string
}

export interface VendorProfile {
  id: string
  code: string
  businessName: string
  contactPerson: string
  email: string
  phone: string
  location: string
  territories: VendorTerritory[]
  assignedLeads: number
  activeBookings: number
  maxActiveBookings: number | null
  completedTours: number
  ratingAvg: number
  averageResponseMinutes: number | null
  status: VendorAccountStatus
  availability: VendorAvailabilityStatus
  availabilitySetting: VendorAvailabilitySetting
  gstNumber: string | null
  commissionPercent: number
  joinedAt: string
}

export interface VendorSessionMember {
  id: string
  name: string
  email: string
  role: VendorMemberRole
  status: VendorMemberStatus
}

export interface VendorMe {
  member: VendorSessionMember
  vendor: VendorProfile
}

export interface UpdateVendorProfileInput {
  businessName?: string
  contactPerson?: string
  email?: string
  phone?: string
  location?: string
  gstNumber?: string | null
  availability?: VendorAvailabilitySetting
  maxActiveBookings?: number | null
}

export type VendorDashboardPeriod = 'today' | 'week' | 'month' | 'year' | 'all'

export interface VendorDashboardQuery {
  period: VendorDashboardPeriod
  from?: string
  to?: string
}

export interface VendorLeadCounts {
  total: number
  new: number
  accepted: number
  rejected: number
  converted: number
}

export interface VendorTourCounts {
  upcoming: number
  ongoing: number
  completed: number
  cancelled: number
}

export interface VendorRecentLeads<TLead> {
  all: TLead[]
  new: TLead[]
  accepted: TLead[]
  rejected: TLead[]
}

export type VendorLeadStatus =
  | 'new'
  | 'accepted'
  | 'converted'
  | 'rejected'
  | 'taken'
  | 'closed'
  | 'cancelled'
  | 'reassigned'
export type VendorLeadSource = 'website' | 'callback' | 'phone' | 'other'

export type VendorTripDuration = '3_4_days' | '5_6_days' | '7_8_days' | '8_10_days'
export type VendorTripTravelMode = 'flights' | 'train'
export type VendorTripItineraryStyle = 'relaxed' | 'easy' | 'balanced' | 'packed'

export interface VendorLead {
  id: string
  reference: string
  status: VendorLeadStatus
  customerName: string | null
  customerEmail: string | null
  customerPhone: string | null
  phoneCountryCode: string | null
  originCity: string | null
  destination: string | null
  packageTitle: string | null
  packageCategory: string | null
  travelDate: string | null
  returnDate: string | null
  travellers: number
  adults: number | null
  children: number | null
  infants: number | null
  seniors: number | null
  durationPreference: VendorTripDuration | null
  travelMode: VendorTripTravelMode | null
  itineraryStyle: VendorTripItineraryStyle | null
  budgetPaise: number | null
  vendorPayoutPaise: number | null
  message: string | null
  hotelCategory: string | null
  mealPlan: string | null
  pickupPoint: string | null
  source: VendorLeadSource
  assignedAt: string | null
  responseDeadline: string | null
  respondedAt: string | null
  rejectionReason: string | null
  cancelReason: string | null
  canCancel: boolean
  cancelUntil: string | null
  cancelBlockedReason: string | null
  createdAt: string
}

export type LeadNoteRole = 'operations' | 'vendor'

export interface VendorLeadNote {
  id: string
  authorName: string
  role: LeadNoteRole
  body: string
  createdAt: string
}

export interface VendorLeadDetail extends VendorLead {
  notes: VendorLeadNote[]
}

export type VendorLeadDecision = 'accepted' | 'declined'

export interface RespondToLeadInput {
  decision: VendorLeadDecision
  note?: string
}

export interface CancelLeadInput {
  reason: string
}

export interface ConvertLeadInput {
  coordinatorName?: string
  coordinatorPhone?: string
}

export type VendorTourStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
export type VendorTourStatusUpdate = 'ongoing' | 'completed'
export type VendorPayoutProgress = 'paid' | 'partial' | 'pending'
export type CustomerPaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'refunded'

export interface VendorBooking {
  id: string
  reference: string
  leadId: string
  customerName: string
  customerEmail: string | null
  customerPhone: string
  phoneCountryCode: string
  destination: string | null
  packageTitle: string | null
  tourStartDate: string | null
  tourEndDate: string | null
  travellers: number
  adults: number | null
  children: number | null
  infants: number | null
  seniors: number | null
  bookingValuePaise: number | null
  payoutPaidPaise: number
  payoutStatus: VendorPayoutProgress
  customerPaymentStatus: CustomerPaymentStatus
  tourStatus: VendorTourStatus
  confirmedAt: string | null
  startedAt: string | null
  completedAt: string | null
  hotelCategory: string | null
  mealPlan: string | null
  transportMode: string | null
  coordinatorName: string
  coordinatorPhone: string
  itinerarySummary: string[]
}

export interface VendorDashboard {
  range: { from: string | null; to: string | null }
  leads: VendorLeadCounts
  tours: VendorTourCounts
  earnings: VendorPayoutSummary
  recentLeads: VendorRecentLeads<VendorLead>
  recentCompletedTours: VendorBooking[]
}

export interface UpdateCoordinatorInput {
  name: string
  phone: string
}

export type VendorPayoutStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled'

export interface VendorPayout {
  id: string
  enquiryId: string | null
  enquiryReference: string | null
  customerName: string | null
  destination: string | null
  amountPaise: number
  status: VendorPayoutStatus
  reference: string | null
  paidAt: string | null
  createdAt: string
}

export interface VendorPayoutSummary {
  pendingPaise: number
  processingPaise: number
  paidPaise: number
}

export interface VendorPayoutPageMeta extends PageMeta {
  summary: VendorPayoutSummary
}

export type VendorNotificationCategory = 'lead' | 'booking' | 'payment' | 'vendor' | 'system'

export interface VendorNotification {
  id: string
  category: VendorNotificationCategory
  title: string
  message: string
  entityType: string | null
  entityId: string | null
  read: boolean
  createdAt: string
}

export interface VendorNotificationPageMeta extends PageMeta {
  unreadCount: number
}

export interface UpdatedCount {
  updated: number
}

export interface VendorMember {
  id: string
  name: string
  email: string
  role: VendorMemberRole
  status: VendorMemberStatus
  invitePending: boolean
  inviteExpiresAt: string | null
  lastSeenAt: string | null
  createdAt: string
}

export interface VendorMemberInvite {
  member: VendorMember
  inviteUrl: string
  emailSent: boolean
}

export interface CreateVendorMemberInput {
  name: string
  email: string
  role: VendorMemberRole
}

export interface UpdateVendorMemberInput {
  role?: VendorMemberRole
  status?: 'active' | 'disabled'
}

export interface VendorInvitation {
  vendorName: string
  memberName: string
  email: string
  role: VendorMemberRole
  expiresAt: string | null
  requiresPassword: boolean
  accessBlockedReason: string | null
}

export interface AcceptInvitationInput {
  token: string
  name?: string
  password: string
}

export type PaymentMethod = 'cash' | 'upi' | 'bank_transfer' | 'card' | 'cheque' | 'other'
export type PaymentEntryKind = 'payment' | 'refund'
export type PaymentParty = 'agency' | 'vendor'
export type PaymentEntryStatus = 'confirmed' | 'pending' | 'rejected' | 'void'
export type PaymentRecorderRole = 'admin' | 'vendor_member'
export type PaymentDueOn = 'date' | 'trip_start' | 'trip_end'
export type PaymentPartStatus = 'paid' | 'partly_paid' | 'overdue' | 'due' | 'upcoming'

export interface PaymentEntry {
  id: string
  enquiryId: string
  receiptNumber: string
  kind: PaymentEntryKind
  amountPaise: number
  method: PaymentMethod
  receivedAt: string
  party: PaymentParty
  vendorId: string | null
  vendorName: string | null
  handledByName: string
  reference: string | null
  note: string | null
  status: PaymentEntryStatus
  statusReason: string | null
  reviewedAt: string | null
  recordedByName: string | null
  recordedByRole: PaymentRecorderRole
  createdAt: string
  editableUntil: string
  canEdit: boolean
}

export interface VendorCollectionPart {
  id: string
  label: string
  amountPaise: number
  paidPaise: number
  dueOn: PaymentDueOn
  dueDate: string | null
  status: PaymentPartStatus
}

export interface VendorBookingPayments {
  collectionAllowed: boolean
  balanceDuePaise: number | null
  toCollect: VendorCollectionPart[]
  entries: PaymentEntry[]
}

export interface RecordCollectionInput {
  amountPaise: number
  method: PaymentMethod
  receivedAt: string
  handledByName?: string | null
  reference?: string | null
  note?: string | null
}

export interface UpdateCollectionInput {
  amountPaise?: number
  method?: PaymentMethod
  receivedAt?: string
  handledByName?: string
  reference?: string | null
  note?: string | null
}

export type CashHandoverStatus = 'confirmed' | 'void'

export interface CashHandover {
  id: string
  vendorId: string
  enquiryId: string | null
  enquiryReference: string | null
  amountPaise: number
  method: PaymentMethod
  handedOverAt: string
  receivedByName: string
  reference: string | null
  note: string | null
  status: CashHandoverStatus
  statusReason: string | null
  createdAt: string
  editableUntil: string
  canEdit: boolean
}

export interface VendorSettlementSummary {
  completedSharePaise: number
  upcomingSharePaise: number
  payoutsPaidPaise: number
  collectedPaise: number
  refundedByVendorPaise: number
  handedOverPaise: number
  cashHeldPaise: number
  owedToVendorPaise: number
}

export interface VendorSettlementBooking {
  enquiryId: string
  reference: string
  customerName: string
  status: string
  travelDate: string | null
  sharePaise: number
  collectedPaise: number
  handedOverPaise: number
  cashKeptPaise: number
  payoutsPaidPaise: number
  suggestedPayoutPaise: number
}

export interface VendorSettlement {
  summary: VendorSettlementSummary
  bookings: VendorSettlementBooking[]
  handovers: CashHandover[]
}
