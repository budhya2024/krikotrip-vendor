import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiCommand, apiGet, apiGetAll, apiGetPage, apiPost } from '@/lib/http'
import { mapLeadDetail, mapLeads } from '@/lib/mappers'
import { queryKeys } from '@/lib/query-keys'
import type {
  ConvertLeadInput,
  RespondToLeadInput,
  VendorLead,
  VendorLeadDetail,
  VendorLeadNote,
  VendorLeadStatus,
} from '@/types/api'

const LEADS_PATH = '/vendor/leads'
const LEAD_COUNT_REFRESH_MS = 60_000

const assignmentTime = (lead: VendorLead): string => lead.assignedAt ?? lead.createdAt

const byMostRecentAssignment = (first: VendorLead, second: VendorLead): number =>
  assignmentTime(second).localeCompare(assignmentTime(first))

export async function fetchVendorLeads(
  statuses: readonly VendorLeadStatus[],
): Promise<VendorLead[]> {
  const groups = await Promise.all(
    statuses.map((status) => apiGetAll<VendorLead>(LEADS_PATH, { status })),
  )
  return groups.flat().sort(byMostRecentAssignment)
}

export async function fetchVendorLeadCount(status: VendorLeadStatus): Promise<number> {
  const page = await apiGetPage<VendorLead>(LEADS_PATH, { status, page: 1, limit: 1 })
  return page.meta.total
}

export function fetchVendorLead(leadId: string): Promise<VendorLeadDetail> {
  return apiGet<VendorLeadDetail>(`${LEADS_PATH}/${leadId}`)
}

export function respondToVendorLead(leadId: string, input: RespondToLeadInput): Promise<void> {
  return apiCommand('PUT', `${LEADS_PATH}/${leadId}/response`, input)
}

export function addVendorLeadNote(leadId: string, body: string): Promise<VendorLeadNote> {
  return apiPost<VendorLeadNote>(`${LEADS_PATH}/${leadId}/notes`, { body })
}

export function convertVendorLead(leadId: string, input: ConvertLeadInput): Promise<void> {
  return apiCommand('POST', `${LEADS_PATH}/${leadId}/convert`, input)
}

export function useVendorLeads(statuses: readonly VendorLeadStatus[]) {
  return useQuery({
    queryKey: queryKeys.leads.list(statuses),
    queryFn: () => fetchVendorLeads(statuses),
    select: mapLeads,
  })
}

export function useVendorLeadCount(status: VendorLeadStatus) {
  return useQuery({
    queryKey: queryKeys.leads.count(status),
    queryFn: () => fetchVendorLeadCount(status),
    refetchInterval: LEAD_COUNT_REFRESH_MS,
  })
}

export function useVendorLead(leadId: string | null) {
  return useQuery({
    queryKey: queryKeys.leads.detail(leadId ?? ''),
    queryFn: leadId ? () => fetchVendorLead(leadId) : skipToken,
    select: mapLeadDetail,
  })
}

interface RespondToLeadVariables extends RespondToLeadInput {
  leadId: string
}

interface AddLeadNoteVariables {
  leadId: string
  body: string
}

interface ConvertLeadVariables extends ConvertLeadInput {
  leadId: string
}

export function useRespondToLead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ leadId, ...input }: RespondToLeadVariables) => respondToVendorLead(leadId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.leads.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]),
  })
}

export function useAddLeadNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ leadId, body }: AddLeadNoteVariables) => addVendorLeadNote(leadId, body),
    onSuccess: (_note, { leadId }) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.detail(leadId) }),
  })
}

export function useConvertLead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ leadId, ...input }: ConvertLeadVariables) => convertVendorLead(leadId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.leads.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]),
  })
}
