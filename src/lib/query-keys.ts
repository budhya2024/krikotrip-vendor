import type {
  VendorDashboardQuery,
  VendorLeadStatus,
  VendorTourStatus,
} from '@/types/api'

export const queryKeys = {
  session: ['vendor', 'session'] as const,
  dashboard: {
    all: ['vendor', 'dashboard'] as const,
    summary: (query: VendorDashboardQuery) => ['vendor', 'dashboard', query] as const,
  },
  leads: {
    all: ['vendor', 'leads'] as const,
    list: (statuses: readonly VendorLeadStatus[]) => ['vendor', 'leads', 'list', statuses] as const,
    count: (status: VendorLeadStatus) => ['vendor', 'leads', 'count', status] as const,
    detail: (id: string) => ['vendor', 'leads', 'detail', id] as const,
  },
  bookings: {
    all: ['vendor', 'bookings'] as const,
    list: (status: VendorTourStatus | null) => ['vendor', 'bookings', 'list', status] as const,
  },
  payouts: {
    all: ['vendor', 'payouts'] as const,
  },
  payments: {
    all: ['vendor', 'payments'] as const,
    booking: (bookingId: string) => ['vendor', 'payments', 'booking', bookingId] as const,
    settlement: ['vendor', 'payments', 'settlement'] as const,
  },
  notifications: {
    all: ['vendor', 'notifications'] as const,
  },
  members: {
    all: ['vendor', 'members'] as const,
  },
  invitations: {
    detail: (token: string) => ['vendor', 'invitations', token] as const,
  },
}
