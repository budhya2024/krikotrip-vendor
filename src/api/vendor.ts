import {
  hashKey,
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { isApiErrorStatus } from '@/lib/api-error'
import { apiGet, apiPatch } from '@/lib/http'
import { mapDashboard, mapSession } from '@/lib/mappers'
import { queryKeys } from '@/lib/query-keys'
import type {
  UpdateVendorProfileInput,
  VendorDashboard,
  VendorDashboardQuery,
  VendorMe,
  VendorProfile,
} from '@/types/api'
import type { VendorSession } from '@/types'

export async function fetchVendorSession(): Promise<VendorMe | null> {
  try {
    return await apiGet<VendorMe>('/vendor/me')
  } catch (error: unknown) {
    if (isApiErrorStatus(error, 401)) {
      return null
    }
    throw error
  }
}

export function updateVendorProfile(input: UpdateVendorProfileInput): Promise<VendorProfile> {
  return apiPatch<VendorProfile>('/vendor/profile', input)
}

export function fetchVendorDashboard(query: VendorDashboardQuery): Promise<VendorDashboard> {
  return apiGet<VendorDashboard>('/vendor/dashboard', { ...query })
}

const selectSession = (me: VendorMe | null): VendorSession | null => (me ? mapSession(me) : null)

const sessionQueryHash = hashKey(queryKeys.session)

export function clearVendorSession(queryClient: QueryClient): void {
  queryClient.setQueryData<VendorMe | null>(queryKeys.session, null)
  queryClient.removeQueries({ predicate: (query) => query.queryHash !== sessionQueryHash })
}

export function hasVendorSession(queryClient: QueryClient): boolean {
  return Boolean(queryClient.getQueryData<VendorMe | null>(queryKeys.session))
}

export function useVendorSessionQuery() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: fetchVendorSession,
    select: selectSession,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
}

export function useUpdateVendorProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateVendorProfile,
    onSuccess: (vendor) => {
      queryClient.setQueryData<VendorMe | null>(queryKeys.session, (current) =>
        current ? { ...current, vendor } : current,
      )
    },
  })
}

export function useVendorDashboard(query: VendorDashboardQuery) {
  return useQuery({
    queryKey: queryKeys.dashboard.summary(query),
    queryFn: () => fetchVendorDashboard(query),
    select: mapDashboard,
    placeholderData: keepPreviousData,
  })
}
