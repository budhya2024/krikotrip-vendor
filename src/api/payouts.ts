import { useQuery } from '@tanstack/react-query'
import { apiGetAll } from '@/lib/http'
import { mapPayouts } from '@/lib/mappers'
import { queryKeys } from '@/lib/query-keys'
import type { VendorPayout } from '@/types/api'

export function fetchVendorPayouts(): Promise<VendorPayout[]> {
  return apiGetAll<VendorPayout>('/vendor/payouts')
}

export function useVendorPayouts() {
  return useQuery({
    queryKey: queryKeys.payouts.all,
    queryFn: fetchVendorPayouts,
    select: mapPayouts,
  })
}
