import { useEffect, useState, type ReactNode } from 'react'
import {
  ACTIVE_VENDOR_ID,
  INITIAL_BOOKINGS,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_VENDORS,
} from '@/data/mockData'
import { AppContext, type AppContextValue } from '@/context/useApp'
import type {
  AppNotification,
  Lead,
  LeadNote,
  PaymentRecord,
  PaymentStatus,
  ThemeMode,
  TourBooking,
  TourStatus,
  Vendor,
  VendorNavKey,
} from '@/types'

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  const saved = window.localStorage.getItem('krikotrip-theme')
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [isSignedOut, setIsSignedOut] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [vendorNav, setVendorNav] = useState<VendorNavKey>('dashboard')

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    window.localStorage.setItem('krikotrip-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const requestLogout = () => {
    setLogoutDialogOpen(true)
  }

  const confirmLogout = () => {
    setLogoutDialogOpen(false)
    setIsSignedOut(true)
  }

  const signInDemo = () => {
    setIsSignedOut(false)
    setVendorNav('dashboard')
  }
  const [activeVendorId, setActiveVendorId] = useState<string>(ACTIVE_VENDOR_ID)
  const [selectedLeadId, setSelectedLeadId] = useState<string>(INITIAL_LEADS[0].id)

  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS)
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS)
  const [bookings, setBookings] = useState<TourBooking[]>(INITIAL_BOOKINGS)
  const [payments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS)
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS,
  )

  const openLeadDetails = (leadId: string) => {
    setSelectedLeadId(leadId)
    setVendorNav('lead-details')
  }

  const updateVendor: AppContextValue['updateVendor'] = (updated) => {
    setVendors((prev) => prev.map((v) => (v.id === updated.id ? updated : v)))
  }

  const acceptLead = (leadId: string, actorName = 'Arjun Mehta') => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== leadId) return l
        const note: LeadNote = {
          id: `N-${Date.now()}`,
          author: actorName,
          role: 'Vendor',
          timestamp: 'Just now',
          content: 'Lead accepted. Preparing customized day-by-day itinerary and hotel options.',
        }
        return {
          ...l,
          status: 'Accepted',
          notes: [note, ...l.notes],
        }
      }),
    )
  }

  const rejectLead = (leadId: string, reason: string, actorName = 'Arjun Mehta') => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== leadId) return l
        const note: LeadNote = {
          id: `N-${Date.now()}`,
          author: actorName,
          role: 'Vendor',
          timestamp: 'Just now',
          content: `Lead rejected: ${reason}`,
        }
        return {
          ...l,
          status: 'Rejected',
          rejectionReason: reason,
          notes: [note, ...l.notes],
        }
      }),
    )
  }

  const addLeadNote = (
    leadId: string,
    content: string,
    author: string,
    role: 'Operations' | 'Vendor',
  ) => {
    const newNote: LeadNote = {
      id: `N-${Date.now()}`,
      author,
      role,
      timestamp: '01 Dec 2026, Just now',
      content,
    }
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, notes: [newNote, ...l.notes] } : l)),
    )
  }

  const updateTourStatus = (bookingId: string, status: TourStatus) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              tourStatus: status,
              completionDate: status === 'Completed' ? '2026-12-09' : b.completionDate,
            }
          : b,
      ),
    )
  }

  const updatePaymentStatus = (bookingId: string, status: PaymentStatus) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              paymentStatus: status,
              paidAmount:
                status === 'Paid'
                  ? b.bookingAmount
                  : status === 'Pending'
                    ? 0
                    : Math.round(b.bookingAmount * 0.5),
            }
          : b,
      ),
    )
  }

  const convertLeadToBooking = (leadId: string) => {
    const lead = leads.find((l) => l.id === leadId)
    if (!lead || lead.status === 'Converted') return

    const activeVendor = vendors.find((v) => v.id === activeVendorId) ?? vendors[0]
    const bookingId = `BK-${8827 + bookings.length}`

    const newBooking: TourBooking = {
      id: bookingId,
      leadId: lead.id,
      customerName: lead.customerName,
      customerEmail: lead.customerEmail,
      customerPhone: lead.phone,
      vendorId: activeVendor.id,
      vendorName: activeVendor.businessName,
      destination: lead.destination,
      packageName: `${lead.packageType} ${lead.destination} Tour`,
      tourStartDate: lead.travelDate,
      tourEndDate: lead.returnDate,
      totalTravellers: lead.travellers,
      bookingAmount: lead.budget,
      paidAmount: 0,
      paymentStatus: 'Pending',
      tourStatus: 'Confirmed',
      hotelCategory: `${lead.packageType} Partner Stays`,
      transportMode: 'Private Transfers',
      coordinatorName: activeVendor.name,
      coordinatorPhone: activeVendor.phone,
      itinerarySummary: [lead.requirements],
    }

    setBookings((prev) => [newBooking, ...prev])
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              status: 'Converted',
              notes: [
                {
                  id: `N-${Date.now()}`,
                  author: activeVendor.name,
                  role: 'Vendor',
                  timestamp: 'Just now',
                  content: `Converted to confirmed booking ${bookingId}.`,
                },
                ...l.notes,
              ],
            }
          : l,
      ),
    )
  }

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        isSignedOut,
        logoutDialogOpen,
        setLogoutDialogOpen,
        requestLogout,
        confirmLogout,
        signInDemo,
        vendorNav,
        setVendorNav,
        activeVendorId,
        setActiveVendorId,
        selectedLeadId,
        openLeadDetails,
        vendors,
        updateVendor,
        leads,
        acceptLead,
        rejectLead,
        convertLeadToBooking,
        addLeadNote,
        bookings,
        updateTourStatus,
        updatePaymentStatus,
        payments,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
