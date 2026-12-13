import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiCommand, apiGetAll } from '@/lib/http'
import { mapBookings } from '@/lib/mappers'
import { queryKeys } from '@/lib/query-keys'
import type {
  UpdateCoordinatorInput,
  VendorBooking,
  VendorTourStatus,
  VendorTourStatusUpdate,
} from '@/types/api'

const BOOKINGS_PATH = '/vendor/bookings'

export function fetchVendorBookings(status: VendorTourStatus | null): Promise<VendorBooking[]> {
  return apiGetAll<VendorBooking>(BOOKINGS_PATH, { status: status ?? undefined })
}

export function updateBookingTourStatus(
  bookingId: string,
  status: VendorTourStatusUpdate,
): Promise<void> {
  return apiCommand('PATCH', `${BOOKINGS_PATH}/${bookingId}/tour-status`, { status })
}

export function updateBookingCoordinator(
  bookingId: string,
  input: UpdateCoordinatorInput,
): Promise<void> {
  return apiCommand('PATCH', `${BOOKINGS_PATH}/${bookingId}/coordinator`, input)
}

export function useVendorBookings(status: VendorTourStatus | null = null) {
  return useQuery({
    queryKey: queryKeys.bookings.list(status),
    queryFn: () => fetchVendorBookings(status),
    select: mapBookings,
  })
}

interface TourStatusVariables {
  bookingId: string
  status: VendorTourStatusUpdate
}

interface CoordinatorVariables extends UpdateCoordinatorInput {
  bookingId: string
}

export function useUpdateTourStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ bookingId, status }: TourStatusVariables) =>
      updateBookingTourStatus(bookingId, status),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.payouts.all }),
      ]),
  })
}

export function useUpdateCoordinator() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ bookingId, ...input }: CoordinatorVariables) =>
      updateBookingCoordinator(bookingId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all }),
  })
}
