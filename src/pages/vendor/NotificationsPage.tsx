import { Bell, CheckCheck } from 'lucide-react'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useVendorNotifications,
} from '@/api/notifications'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { cn } from '@/lib/utils'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function NotificationsPage() {
  const notificationsQuery = useVendorNotifications()
  const markNotificationRead = useMarkNotificationRead()
  const markAllNotificationsRead = useMarkAllNotificationsRead()
  const { notice, showError } = useTimedNotice()

  const scoped = notificationsQuery.data?.items ?? []
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
            Notifications
          </h1>
        </div>
        <Button
          variant="secondary"
          disabled={unreadCount === 0 || markAllNotificationsRead.isPending}
          onClick={() => markAllNotificationsRead.mutate(undefined, { onError: showError })}
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all as read
        </Button>
      </div>

      {notice && <ActionNotice tone={notice.tone} message={notice.message} />}

      {notificationsQuery.isPending ? (
        <LoadingState title="Loading notifications" />
      ) : notificationsQuery.isError ? (
        <ErrorState
          error={notificationsQuery.error}
          onRetry={() => void notificationsQuery.refetch()}
        />
      ) : scoped.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are completely caught up on all activity."
        />
      ) : (
        <Card className="divide-y divide-[#E2E8F0] overflow-hidden">
          {scoped.map((n) => (
            <div
              key={n.id}
              className={cn(
                'flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between bg-white',
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'mt-1.5 h-2 w-2 shrink-0 rounded-[2px]',
                    !n.read ? 'bg-[#4338CA]' : 'bg-[#CBD5E1]',
                  )}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-semibold text-[#0F172A]">{n.title}</h3>
                    <StatusBadge status={n.category} />
                  </div>
                  <p className="mt-0.5 text-xs text-[#475569]">{n.message}</p>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">{n.timestamp}</p>
                </div>
              </div>

              {!n.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={markNotificationRead.isPending}
                  onClick={() => markNotificationRead.mutate(n.id, { onError: showError })}
                  className="self-start sm:self-center"
                >
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
