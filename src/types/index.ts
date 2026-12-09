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
  name: string
  businessName: string
  email: string
  phone: string
  city: string
  destinations: string[]
  assignedLeads: number
  activeCapacity: number
  maxCapacity: number
  completedTours: number
  rating: number
  responseSla: string
  status: VendorStatus
  availability: VendorAvailability
  joinedDate: string
  gstNumber: string
  commissionRate: number
}

export type LeadStatus =
  | 'Pending'
  | 'Assigned'
  | 'Accepted'
  | 'Rejected'
  | 'Converted'

export interface LeadNote {
  id: string
  author: string
  role: 'Operations' | 'Vendor'
  timestamp: string
  content: string
}

export interface Lead {
  id: string
  customerName: string
  customerEmail: string
  phone: string
  originCity: string
  destination: string
  travelDate: string
  returnDate: string
  travellers: number
  adults: number
  children: number
  budget: number
  packageType: 'Luxury' | 'Premium' | 'Standard' | 'Honeymoon' | 'Group'
  requirements: string
  assignedVendorId: string | null
  assignedVendorName: string | null
  assignedDate: string | null
  responseDeadline: string | null
  status: LeadStatus
  rejectionReason?: string
  createdDate: string
  source: 'Website' | 'Partner Referral' | 'Meta Ads' | 'Organic Search'
  notes: LeadNote[]
}

export interface AssignmentHistoryItem {
  id: string
  leadId: string
  customerName: string
  destination: string
  vendorId: string
  vendorName: string
  assignedBy: string
  assignedDate: string
  deadline: string
  responseStatus: 'Pending Response' | 'Accepted' | 'Declined' | 'Reassigned'
  responseTime?: string
}

export type PaymentStatus = 'Paid' | 'Partial' | 'Pending' | 'Refunded'
export type TourStatus = 'Confirmed' | 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled'

export interface TourBooking {
  id: string
  leadId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  vendorId: string
  vendorName: string
  destination: string
  packageName: string
  tourStartDate: string
  tourEndDate: string
  totalTravellers: number
  bookingAmount: number
  paidAmount: number
  paymentStatus: PaymentStatus
  tourStatus: TourStatus
  completionDate?: string
  hotelCategory: string
  transportMode: string
  coordinatorName: string
  coordinatorPhone: string
  itinerarySummary: string[]
}

export interface PaymentRecord {
  id: string
  bookingId: string
  vendorId: string
  vendorName: string
  customerName: string
  destination: string
  grossAmount: number
  commissionAmount: number
  netPayout: number
  paymentMethod: 'Bank Transfer (NEFT)' | 'UPI Corporate' | 'Wire Transfer'
  transactionDate: string
  status: 'Settled' | 'Processing' | 'On Hold'
}

export interface AppNotification {
  id: string
  title: string
  message: string
  category: 'Lead' | 'Booking' | 'Payment' | 'Vendor' | 'System'
  timestamp: string
  read: boolean
}
