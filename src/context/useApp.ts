import { createContext, useContext } from 'react'
import type {
  AppNotification,
  Lead,
  PaymentRecord,
  PaymentStatus,
  ThemeMode,
  TourBooking,
  TourStatus,
  Vendor,
  VendorNavKey,
} from '@/types'

export interface AppContextValue {
  theme: ThemeMode
  toggleTheme: () => void
  isSignedOut: boolean
  logoutDialogOpen: boolean
  setLogoutDialogOpen: (open: boolean) => void
  requestLogout: () => void
  confirmLogout: () => void
  signInDemo: () => void
  vendorNav: VendorNavKey
  setVendorNav: (nav: VendorNavKey) => void
  activeVendorId: string
  setActiveVendorId: (id: string) => void
  selectedLeadId: string
  openLeadDetails: (leadId: string) => void

  vendors: Vendor[]
  updateVendor: (vendor: Vendor) => void

  leads: Lead[]
  acceptLead: (leadId: string, actorName?: string) => void
  rejectLead: (leadId: string, reason: string, actorName?: string) => void
  convertLeadToBooking: (leadId: string) => void
  addLeadNote: (
    leadId: string,
    content: string,
    author: string,
    role: 'Operations' | 'Vendor',
  ) => void

  bookings: TourBooking[]
  updateTourStatus: (bookingId: string, status: TourStatus) => void
  updatePaymentStatus: (bookingId: string, status: PaymentStatus) => void
  payments: PaymentRecord[]

  notifications: AppNotification[]
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
