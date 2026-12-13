import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-error'

const MAX_QUERY_RETRIES = 2

const isRetryable = (error: Error): boolean =>
  !(error instanceof ApiError) || error.statusCode === 0 || error.statusCode >= 500

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => failureCount < MAX_QUERY_RETRIES && isRetryable(error),
    },
    mutations: {
      retry: false,
    },
  },
})
