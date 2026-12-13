import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGetPage, apiPost } from '@/lib/http'
import { mapNotification } from '@/lib/mappers'
import { queryKeys } from '@/lib/query-keys'
import type {
  ApiEnvelope,
  UpdatedCount,
  VendorNotification,
  VendorNotificationPageMeta,
} from '@/types/api'
import type { NotificationFeed } from '@/types'

const NOTIFICATIONS_PATH = '/vendor/notifications'
const NOTIFICATION_FEED_LIMIT = 50
const NOTIFICATION_REFRESH_MS = 60_000

type NotificationPage = ApiEnvelope<VendorNotification[], VendorNotificationPageMeta>

export function fetchVendorNotifications(): Promise<NotificationPage> {
  return apiGetPage<VendorNotification, VendorNotificationPageMeta>(NOTIFICATIONS_PATH, {
    page: 1,
    limit: NOTIFICATION_FEED_LIMIT,
  })
}

export function markVendorNotificationRead(notificationId: string): Promise<UpdatedCount> {
  return apiPost<UpdatedCount>(`${NOTIFICATIONS_PATH}/${notificationId}/read`)
}

export function markAllVendorNotificationsRead(): Promise<UpdatedCount> {
  return apiPost<UpdatedCount>(`${NOTIFICATIONS_PATH}/read-all`)
}

const selectFeed = (page: NotificationPage): NotificationFeed => ({
  items: page.data.map(mapNotification),
  unreadCount: page.meta.unreadCount,
})

export function useVendorNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: fetchVendorNotifications,
    select: selectFeed,
    refetchInterval: NOTIFICATION_REFRESH_MS,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markVendorNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllVendorNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  })
}
