import type {
  VendorLeadCounts,
  VendorMemberRole,
  VendorRecentLeads,
  VendorTourCounts,
} from '@/types/api'

export type ThemeMode = 'light' | 'dark'

export type VendorNavKey =
  | 'dashboard'
  | 'new-leads'
  | 'accepted-leads'
  | 'rejected-leads'
  | 'my-bookings'
  | 'ongoing-tours'
  | 'completed-tours'
  | 'payment-history'
  | 'notifications'
  | 'profile-settings'
  | 'lead-details'

export type VendorStatus = 'Active' | 'Pending Review' | 'Suspended'
export type VendorAvailability = 'Available' | 'Near Capacity' | 'Unavailable'

export interface Vendor {
  id: string
  code: string
  name: string
  businessName: string
  email: string
  phone: string
  city: string
  destinations: string[]
  assignedLeads: number
  activeCapacity: number
  maxCapacity: number | null
  completedTours: number
  rating: number
  responseSla: string
  status: VendorStatus
  availability: VendorAvailability
  joinedDate: string
  gstNumber: string | null
  commissionRate: number
}

export interface SessionMember {
  id: string
  name: string
  email: string
  role: VendorMemberRole
}

export interface VendorSession {
  member: SessionMember
  vendor: Vendor
  canRespondToLeads: boolean
  canManageProfile: boolean
}

export type LeadStatus =
  | 'New'
  | 'Accepted'
  | 'Converted'
  | 'Declined'
  | 'Taken'
  | 'Closed'
  | 'Cancelled'
  | 'Reassigned'

export interface LeadNote {
  id: string
  author: string
  role: 'Operations' | 'Vendor'
  timestamp: string
  content: string
}

export interface Lead {
  id: string
  reference: string
  customerName: string | null
  customerEmail: string | null
  phone: string | null
  originCity: string | null
  destination: string | null
  travelDate: string | null
  returnDate: string | null
  travellers: number
  travellerGroups: string | null
  durationPreference: string | null
  travelMode: string | null
  itineraryStyle: string | null
  budget: number | null
  packageType: string | null
  requirements: string | null
  assignedDate: string | null
  responseDeadline: string | null
  status: LeadStatus
  isOwner: boolean
  rejectionReason: string | null
  cancelReason: string | null
  canCancel: boolean
  cancelUntil: string | null
  cancelBlockedReason: string | null
  createdDate: string
  source: string
  notes: LeadNote[]
}

export type PaymentStatus = 'Paid' | 'Partial' | 'Pending' | 'Refunded'
export type TourStatus = 'Confirmed' | 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled'

export interface TourBooking {
  id: string
  reference: string
  leadId: string
  customerName: string
  customerEmail: string | null
  customerPhone: string
  destination: string | null
  packageName: string | null
  tourStartDate: string | null
  tourEndDate: string | null
  totalTravellers: number
  bookingAmount: number | null
  paidAmount: number
  paymentStatus: PaymentStatus
  tourStatus: TourStatus
  completionDate: string | null
  hotelCategory: string | null
  transportMode: string | null
  coordinatorName: string
  coordinatorPhone: string
  itinerarySummary: string[]
}

export type PayoutRecordStatus = 'Settled' | 'Processing' | 'Pending' | 'On Hold' | 'Cancelled'

export interface PaymentRecord {
  id: string
  payoutReference: string | null
  bookingReference: string | null
  customerName: string | null
  destination: string | null
  grossAmount: number | null
  commissionAmount: number | null
  netPayout: number
  paymentMethod: string | null
  transactionDate: string
  status: PayoutRecordStatus
}

export interface AppNotification {
  id: string
  title: string
  message: string
  category: 'Lead' | 'Booking' | 'Payment' | 'Vendor' | 'System'
  timestamp: string
  read: boolean
}

export interface NotificationFeed {
  items: AppNotification[]
  unreadCount: number
}

export type NoticeTone = 'info' | 'success' | 'error'

export interface Notice {
  tone: NoticeTone
  message: string
}

export interface DashboardSummary {
  leads: VendorLeadCounts
  tours: VendorTourCounts
  recentLeads: VendorRecentLeads<Lead>
  recentCompletedTours: TourBooking[]
}
