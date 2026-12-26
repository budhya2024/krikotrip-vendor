import {
  skipToken,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query'
import { apiCommand, apiGet, apiGetAll, apiGetPage, apiPost } from '@/lib/http'
import { mapLeadDetail, mapLeads } from '@/lib/mappers'
import { queryKeys } from '@/lib/query-keys'
import type { Lead } from '@/types'
import type {
  CancelLeadInput,
  ConvertLeadInput,
  RespondToLeadInput,
  VendorLead,
  VendorLeadDetail,
  VendorLeadNote,
  VendorLeadStatus,
} from '@/types/api'

const LEADS_PATH = '/vendor/leads'
const LEAD_REFRESH_MS = 10_000
const POLLED_LEAD_STATUSES: ReadonlySet<VendorLeadStatus> = new Set(['new', 'accepted'])

const leadListRefreshInterval = (status: VendorLeadStatus): number | false =>
  POLLED_LEAD_STATUSES.has(status) ? LEAD_REFRESH_MS : false

const assignmentTime = (lead: VendorLead): string => lead.assignedAt ?? lead.createdAt

const byMostRecentAssignment = (first: VendorLead, second: VendorLead): number =>
  assignmentTime(second).localeCompare(assignmentTime(first))

export function fetchVendorLeads(status: VendorLeadStatus): Promise<VendorLead[]> {
  return apiGetAll<VendorLead>(LEADS_PATH, { status })
}

interface VendorLeadsResult {
  data: Lead[] | undefined
  isPending: boolean
  isError: boolean
  error: Error | null
  refetch: () => Promise<unknown>
}

const combineLeadLists = (results: UseQueryResult<VendorLead[]>[]): VendorLeadsResult => {
  const lists = results.map((result) => result.data)
  const isLoaded = lists.every((list) => list !== undefined)
  return {
    data: isLoaded
      ? mapLeads(lists.flatMap((list) => list ?? []).sort(byMostRecentAssignment))
      : undefined,
    isPending: results.some((result) => result.isPending),
    isError: results.some((result) => result.isError),
    error: results.find((result) => result.error)?.error ?? null,
    refetch: () => Promise.all(results.map((result) => result.refetch())),
  }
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

export function cancelVendorLead(leadId: string, input: CancelLeadInput): Promise<VendorLead> {
  return apiPost<VendorLead>(`${LEADS_PATH}/${leadId}/cancel`, input)
}

export function convertVendorLead(leadId: string, input: ConvertLeadInput): Promise<void> {
  return apiCommand('POST', `${LEADS_PATH}/${leadId}/convert`, input)
}

export function useVendorLeads(statuses: readonly VendorLeadStatus[]): VendorLeadsResult {
  return useQueries({
    queries: statuses.map((status) => ({
      queryKey: queryKeys.leads.list(status),
      queryFn: () => fetchVendorLeads(status),
      refetchInterval: leadListRefreshInterval(status),
    })),
    combine: combineLeadLists,
  })
}

export function useVendorLeadCount(status: VendorLeadStatus) {
  return useQuery({
    queryKey: queryKeys.leads.count(status),
    queryFn: () => fetchVendorLeadCount(status),
    refetchInterval: LEAD_REFRESH_MS,
  })
}

export function useVendorLead(leadId: string | null) {
  return useQuery({
    queryKey: queryKeys.leads.detail(leadId ?? ''),
    queryFn: leadId ? () => fetchVendorLead(leadId) : skipToken,
    select: mapLeadDetail,
    refetchInterval: LEAD_REFRESH_MS,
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

interface CancelLeadVariables extends CancelLeadInput {
  leadId: string
}

export function useRespondToLead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ leadId, ...input }: RespondToLeadVariables) => respondToVendorLead(leadId, input),
    onSettled: () =>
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

export function useCancelLead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ leadId, ...input }: CancelLeadVariables) => cancelVendorLead(leadId, input),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.leads.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
      ]),
  })
}
