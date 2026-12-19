import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/http'
import { queryKeys } from '@/lib/query-keys'
import type {
  RecordCollectionInput,
  UpdateCollectionInput,
  VendorBookingPayments,
  VendorSettlement,
} from '@/types/api'

const bookingPaymentsPath = (bookingId: string) => `/vendor/bookings/${bookingId}/payments`
const paymentPath = (paymentId: string) => `/vendor/payments/${paymentId}`

export function fetchBookingPayments(bookingId: string): Promise<VendorBookingPayments> {
  return apiGet<VendorBookingPayments>(bookingPaymentsPath(bookingId))
}

export function recordCollection(
  bookingId: string,
  input: RecordCollectionInput,
): Promise<VendorBookingPayments> {
  return apiPost<VendorBookingPayments>(bookingPaymentsPath(bookingId), input)
}

export function updateCollection(
  paymentId: string,
  input: UpdateCollectionInput,
): Promise<VendorBookingPayments> {
  return apiPatch<VendorBookingPayments>(paymentPath(paymentId), input)
}

export function deleteCollection(paymentId: string): Promise<VendorBookingPayments> {
  return apiDelete<VendorBookingPayments>(paymentPath(paymentId))
}

export function fetchVendorSettlement(): Promise<VendorSettlement> {
  return apiGet<VendorSettlement>('/vendor/settlement')
}

export function useBookingPayments(bookingId: string) {
  return useQuery({
    queryKey: queryKeys.payments.booking(bookingId),
    queryFn: () => fetchBookingPayments(bookingId),
  })
}

export function useVendorSettlement() {
  return useQuery({
    queryKey: queryKeys.payments.settlement,
    queryFn: fetchVendorSettlement,
  })
}

function useBookingPaymentsCache(bookingId: string) {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.payments.booking(bookingId)
  return {
    onSuccess: (payments: VendorBookingPayments) => {
      queryClient.setQueryData(queryKey, payments)
    },
    onError: () => queryClient.invalidateQueries({ queryKey }),
  }
}

interface UpdateCollectionVariables extends UpdateCollectionInput {
  paymentId: string
}

export function useRecordCollection(bookingId: string) {
  const bookingPaymentsCache = useBookingPaymentsCache(bookingId)
  return useMutation({
    mutationFn: (input: RecordCollectionInput) => recordCollection(bookingId, input),
    ...bookingPaymentsCache,
  })
}

export function useUpdateCollection(bookingId: string) {
  const bookingPaymentsCache = useBookingPaymentsCache(bookingId)
  return useMutation({
    mutationFn: ({ paymentId, ...input }: UpdateCollectionVariables) =>
      updateCollection(paymentId, input),
    ...bookingPaymentsCache,
  })
}

export function useDeleteCollection(bookingId: string) {
  const bookingPaymentsCache = useBookingPaymentsCache(bookingId)
  return useMutation({
    mutationFn: deleteCollection,
    ...bookingPaymentsCache,
  })
}
