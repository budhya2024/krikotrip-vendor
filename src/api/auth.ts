import { useMutation, useQueryClient } from '@tanstack/react-query'
import { clearVendorSession } from '@/api/vendor'
import { apiCommand, apiPost } from '@/lib/http'
import { queryKeys } from '@/lib/query-keys'
import type { AuthUser } from '@/types/api'

const VENDOR_AUTH_PATH = '/auth/vendor'

export interface SignInInput {
  email: string
  password: string
}

export async function signInVendor(input: SignInInput): Promise<AuthUser> {
  const result = await apiPost<{ user: AuthUser }>(`${VENDOR_AUTH_PATH}/sign-in`, input)
  return result.user
}

export function signOutVendor(): Promise<void> {
  return apiCommand('POST', `${VENDOR_AUTH_PATH}/sign-out`)
}

export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signInVendor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.session }),
  })
}

export function useSignOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signOutVendor,
    onSettled: () => clearVendorSession(queryClient),
  })
}
