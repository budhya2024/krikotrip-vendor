import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost } from '@/lib/http'
import { queryKeys } from '@/lib/query-keys'
import type { AcceptInvitationInput, AuthUser, VendorInvitation } from '@/types/api'

const INVITATIONS_PATH = '/vendor/invitations'

export function fetchVendorInvitation(token: string): Promise<VendorInvitation> {
  return apiGet<VendorInvitation>(`${INVITATIONS_PATH}/${encodeURIComponent(token)}`)
}

export async function acceptVendorInvitation(input: AcceptInvitationInput): Promise<AuthUser> {
  const result = await apiPost<{ user: AuthUser }>(`${INVITATIONS_PATH}/accept`, input)
  return result.user
}

export function useVendorInvitation(token: string) {
  return useQuery({
    queryKey: queryKeys.invitations.detail(token),
    queryFn: () => fetchVendorInvitation(token),
    retry: false,
    staleTime: Infinity,
  })
}

export function useAcceptInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: acceptVendorInvitation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.session }),
  })
}
