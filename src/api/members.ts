import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/http'
import { queryKeys } from '@/lib/query-keys'
import type {
  CreateVendorMemberInput,
  UpdateVendorMemberInput,
  VendorMember,
  VendorMemberInvite,
} from '@/types/api'

const MEMBERS_PATH = '/vendor/members'

export function fetchVendorMembers(): Promise<VendorMember[]> {
  return apiGet<VendorMember[]>(MEMBERS_PATH)
}

export function createVendorMember(input: CreateVendorMemberInput): Promise<VendorMemberInvite> {
  return apiPost<VendorMemberInvite>(MEMBERS_PATH, input)
}

export function updateVendorMember(
  memberId: string,
  input: UpdateVendorMemberInput,
): Promise<VendorMember> {
  return apiPatch<VendorMember>(`${MEMBERS_PATH}/${memberId}`, input)
}

export function deleteVendorMember(memberId: string): Promise<{ deleted: true }> {
  return apiDelete<{ deleted: true }>(`${MEMBERS_PATH}/${memberId}`)
}

export function reinviteVendorMember(memberId: string): Promise<VendorMemberInvite> {
  return apiPost<VendorMemberInvite>(`${MEMBERS_PATH}/${memberId}/invite`)
}

interface UpdateMemberVariables extends UpdateVendorMemberInput {
  memberId: string
}

export function useVendorMembers(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.members.all,
    queryFn: fetchVendorMembers,
    enabled,
  })
}

function useInvalidateMembers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.members.all })
}

export function useCreateVendorMember() {
  const invalidateMembers = useInvalidateMembers()
  return useMutation({ mutationFn: createVendorMember, onSuccess: invalidateMembers })
}

export function useUpdateVendorMember() {
  const queryClient = useQueryClient()
  const invalidateMembers = useInvalidateMembers()
  return useMutation({
    mutationFn: ({ memberId, ...input }: UpdateMemberVariables) =>
      updateVendorMember(memberId, input),
    onSuccess: () =>
      Promise.all([
        invalidateMembers(),
        queryClient.invalidateQueries({ queryKey: queryKeys.session }),
      ]),
  })
}

export function useDeleteVendorMember() {
  const invalidateMembers = useInvalidateMembers()
  return useMutation({ mutationFn: deleteVendorMember, onSuccess: invalidateMembers })
}

export function useReinviteVendorMember() {
  const invalidateMembers = useInvalidateMembers()
  return useMutation({ mutationFn: reinviteVendorMember, onSuccess: invalidateMembers })
}
