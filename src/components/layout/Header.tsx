import { Bell, ChevronDown, Menu, Moon, Sun } from 'lucide-react'
import { useVendorLead } from '@/api/leads'
import {
  useMarkNotificationRead,
  useVendorNotifications,
} from '@/api/notifications'
import { useApp, useSession } from '@/context/useApp'
import { Breadcrumbs, type BreadcrumbItem } from '@/components/shared/Breadcrumbs'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { AppNotification, VendorNavKey } from '@/types'

interface HeaderProps {
  onOpenMobileMenu: () => void
}

const NO_NOTIFICATIONS: AppNotification[] = []

const VENDOR_TITLES: Record<VendorNavKey, string> = {
  dashboard: 'Dashboard',
  'new-leads': 'New Leads',
  'accepted-leads': 'Accepted Leads',
  'rejected-leads': 'Rejected Leads',
  'my-bookings': 'My Bookings',
  'ongoing-tours': 'Ongoing Tours',
  'completed-tours': 'Completed Tours',
  'payment-history': 'Payment History',
  notifications: 'Notifications',
  'profile-settings': 'Profile Settings',
  'lead-details': 'Lead Details',
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const {
    theme,
    toggleTheme,
    vendorNav,
    setVendorNav,
    selectedLeadId,
    requestLogout,
  } = useApp()
  const { member } = useSession()
  const notificationsQuery = useVendorNotifications()
  const markNotificationRead = useMarkNotificationRead()
  const selectedLeadQuery = useVendorLead(vendorNav === 'lead-details' ? selectedLeadId : null)

  const notifications = notificationsQuery.data?.items ?? NO_NOTIFICATIONS
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0
  const selectedLeadLabel = selectedLeadQuery.data?.reference ?? '—'

  const breadcrumbs: BreadcrumbItem[] = (() => {
    const items: BreadcrumbItem[] = [
      { label: 'Vendor', onClick: () => setVendorNav('dashboard') },
    ]
    if (vendorNav === 'lead-details') {
      items.push({ label: 'New Leads', onClick: () => setVendorNav('new-leads') })
      items.push({ label: selectedLeadLabel })
    } else {
      items.push({ label: VENDOR_TITLES[vendorNav] })
    }
    return items
  })()

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-3 sm:px-4 lg:px-6">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC] lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <Breadcrumbs items={breadcrumbs} className="hidden sm:flex" />
        <span className="text-xs font-semibold text-[#0F172A] truncate sm:hidden">
          {breadcrumbs[breadcrumbs.length - 1]?.label}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Notifications"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-xs font-semibold text-[#0F172A]">Notifications</span>
              <button
                type="button"
                onClick={() => setVendorNav('notifications')}
                className="text-[11px] font-medium text-[#4338CA] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <DropdownMenuSeparator />
            <div className="max-h-64 overflow-y-auto divide-y divide-[#F1F5F9]">
              {notifications.slice(0, 4).map((n) => (
                <DropdownMenuItem
                  key={n.id}
                  onClick={() => {
                    if (!n.read) markNotificationRead.mutate(n.id)
                  }}
                  className="flex flex-col items-start gap-0.5 py-2"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-xs font-medium truncate',
                        !n.read ? 'text-[#0F172A]' : 'text-[#64748B]',
                      )}
                    >
                      {n.title}
                    </span>
                    {!n.read && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#4338CA]" />
                    )}
                  </div>
                  <span className="text-[10px] text-[#94A3B8]">{n.timestamp}</span>
                </DropdownMenuItem>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-8 items-center gap-2 rounded-[4px] border border-[#E2E8F0] bg-white px-2 hover:bg-[#F8FAFC] cursor-pointer"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-[4px] bg-[#1E293B] text-[10px] font-semibold text-white">
                {member.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="hidden md:inline text-xs font-medium text-[#0F172A]">
                {member.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => setVendorNav('profile-settings')}>
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setVendorNav('payment-history')}>
              Payment History
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={requestLogout}
              className="text-[#B91C1C] focus:text-[#B91C1C]"
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
