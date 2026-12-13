import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/config/env'
import {
  ApiError,
  CONNECTION_ERROR_MESSAGE,
  NETWORK_ERROR_CODE,
  type ApiErrorPayload,
} from '@/lib/api-error'
import { notifySessionExpired } from '@/lib/session-events'
import type { ApiEnvelope, PageMeta } from '@/types/api'

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

export type QueryParams = Record<string, string | number | boolean | undefined>

const MAX_PAGE_LIMIT = 100

const apiBaseUrl = `${env.VITE_API_URL}/api/v1`
const refreshPath = '/auth/vendor/refresh'
const sessionlessPathPrefixes = ['/auth/', '/vendor/invitations']
const REQUEST_TIMEOUT_MS = 15_000

const http = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
})

const refreshClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
})

let refreshInFlight: Promise<boolean> | null = null

const refreshVendorSession = (): Promise<boolean> => {
  refreshInFlight ??= refreshClient
    .post(refreshPath)
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null
    })
  return refreshInFlight
}

const skipsSessionRefresh = (url: string | undefined): boolean =>
  Boolean(url && sessionlessPathPrefixes.some((prefix) => url.startsWith(prefix)))

const readErrorPayload = (body: unknown, fallbackMessage: string): ApiErrorPayload => {
  if (typeof body !== 'object' || body === null || !('error' in body)) {
    return { code: 'HTTP_ERROR', message: fallbackMessage }
  }
  const { error } = body
  if (typeof error !== 'object' || error === null) {
    return { code: 'HTTP_ERROR', message: fallbackMessage }
  }
  return {
    code: 'code' in error && typeof error.code === 'string' ? error.code : 'UNKNOWN_ERROR',
    message:
      'message' in error && typeof error.message === 'string' ? error.message : fallbackMessage,
    details: 'details' in error ? error.details : undefined,
    requestId:
      'requestId' in error && typeof error.requestId === 'string' ? error.requestId : undefined,
  }
}

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    throw error
  }
  if (!error.response) {
    throw new ApiError(0, { code: NETWORK_ERROR_CODE, message: CONNECTION_ERROR_MESSAGE })
  }

  const originalRequest: RetriableRequestConfig | undefined = error.config
  if (
    error.response.status === 401 &&
    originalRequest &&
    !originalRequest._retry &&
    !skipsSessionRefresh(originalRequest.url)
  ) {
    originalRequest._retry = true
    if (await refreshVendorSession()) {
      return http(originalRequest)
    }
    notifySessionExpired()
  }

  throw new ApiError(error.response.status, readErrorPayload(error.response.data, error.message))
})

const send = async <TData, TMeta = undefined>(
  config: AxiosRequestConfig,
): Promise<ApiEnvelope<TData, TMeta>> => {
  const response = await http.request<ApiEnvelope<TData, TMeta>>(config)
  return response.data
}

export const apiGet = async <TData>(url: string, params?: QueryParams): Promise<TData> =>
  (await send<TData>({ method: 'GET', url, params })).data

export const apiGetPage = <TItem, TMeta extends PageMeta = PageMeta>(
  url: string,
  params?: QueryParams,
): Promise<ApiEnvelope<TItem[], TMeta>> => send<TItem[], TMeta>({ method: 'GET', url, params })

export const apiGetAll = async <TItem>(url: string, params?: QueryParams): Promise<TItem[]> => {
  const pageParams = (page: number): QueryParams => ({ ...params, page, limit: MAX_PAGE_LIMIT })
  const firstPage = await apiGetPage<TItem>(url, pageParams(1))
  const remainingPageNumbers = Array.from(
    { length: Math.max(0, firstPage.meta.totalPages - 1) },
    (_, index) => index + 2,
  )
  const remainingPages = await Promise.all(
    remainingPageNumbers.map((page) => apiGetPage<TItem>(url, pageParams(page))),
  )
  return firstPage.data.concat(...remainingPages.map((page) => page.data))
}

export const apiPost = async <TData>(url: string, body?: object): Promise<TData> =>
  (await send<TData>({ method: 'POST', url, data: body })).data

export const apiPatch = async <TData>(url: string, body: object): Promise<TData> =>
  (await send<TData>({ method: 'PATCH', url, data: body })).data

export const apiDelete = async <TData>(url: string): Promise<TData> =>
  (await send<TData>({ method: 'DELETE', url })).data

export const apiCommand = async (
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  body?: object,
): Promise<void> => {
  await http.request({ method, url, data: body })
}
