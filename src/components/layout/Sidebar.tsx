import {
  Bell,
  Briefcase,
  CheckCircle2,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/context/useApp'
import { cn } from '@/lib/utils'
import type { VendorNavKey } from '@/types'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

interface NavItem {
  key: VendorNavKey
  label: string
  icon: typeof LayoutDashboard
  badge?: number
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const {
    vendorNav,
    setVendorNav,
    leads,
    notifications,
    markNotificationRead,
    activeVendorId,
    requestLogout,
  } = useApp()

  const vendorNewLeadsCount = leads.filter(
    (l) => l.assignedVendorId === activeVendorId && l.status === 'Assigned',
  ).length
  const unreadVendorCount = notifications.filter((n) => !n.read).length

  const vendorItems: NavItem[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'new-leads', label: 'New Leads', icon: Inbox, badge: vendorNewLeadsCount || undefined },
    { key: 'accepted-leads', label: 'Accepted Leads', icon: UserCheck },
    { key: 'rejected-leads', label: 'Rejected Leads', icon: XCircle },
    { key: 'my-bookings', label: 'My Bookings', icon: Briefcase },
    { key: 'ongoing-tours', label: 'Ongoing Tours', icon: MapPin },
    { key: 'completed-tours', label: 'Completed Tours', icon: CheckCircle2 },
    { key: 'payment-history', label: 'Payment History', icon: CreditCard },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadVendorCount || undefined },
  ]

  const handleSelectVendor = (key: VendorNavKey) => {
    setVendorNav(key)
    onCloseMobile()
  }

  const handleLogoutClick = () => {
    onCloseMobile()
    requestLogout()
  }

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const isCompact = collapsed && !isMobileDrawer

    return (
      <div className="flex h-full flex-col bg-[#111827] text-[#CBD5E1]">
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-14 shrink-0 items-center border-b border-[#1F2937]',
            isCompact ? 'justify-center px-2' : 'justify-between px-4',
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[#4338CA] text-white font-semibold text-xs">
              KT
            </div>
            {!isCompact && (
              <span className="text-sm font-semibold tracking-tight text-white truncate">
                KrikoTrip
              </span>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-[4px] p-1 text-[#94A3B8] hover:bg-[#1F2937] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                className="hidden lg:inline-flex rounded-[4px] p-1 text-[#94A3B8] hover:bg-[#1F2937] hover:text-white cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav className="dark-scroll flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
          {vendorItems.map((item) => {
            const Icon = item.icon
            const active =
              vendorNav === item.key ||
              (vendorNav === 'lead-details' && item.key === 'new-leads')
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectVendor(item.key)}
                title={isCompact ? item.label : undefined}
                className={cn(
                  'group flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-[#4338CA] text-white'
                    : 'text-[#CBD5E1] hover:bg-[#1F2937] hover:text-white',
                  isCompact && 'justify-center px-2',
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    active ? 'text-white' : 'text-[#94A3B8] group-hover:text-white',
                  )}
                />
                {!isCompact && (
                  <>
                    <span className="flex-1 text-left truncate">{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={cn(
                          'rounded-[4px] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#1F2937] text-[#E2E8F0]',
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            )
          })}
        </nav>

        {/* Left-Side Live Notifications Feed */}
        {!isCompact && (
          <div className="border-t border-[#1F2937] px-2.5 py-2.5">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Notifications
              </span>
              <button
                type="button"
                onClick={() => handleSelectVendor('notifications')}
                className="text-[11px] font-medium text-[#818CF8] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto dark-scroll">
              {notifications.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id)
                    handleSelectVendor('notifications')
                  }}
                  className="flex w-full items-start gap-2 rounded-[4px] border border-[#1F2937] bg-[#0B1120] px-2.5 py-2 text-left transition-colors hover:border-[#334155] cursor-pointer"
                >
                  <span
                    className={cn(
                      'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[1px]',
                      !n.read ? 'bg-[#818CF8]' : 'bg-[#475569]',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'truncate text-[11.5px] font-medium',
                        !n.read ? 'text-white' : 'text-[#94A3B8]',
                      )}
                    >
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#64748B]">{n.timestamp}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Settings & Logout Section */}
        <div className="border-t border-[#1F2937] p-2.5 space-y-0.5">
          <button
            type="button"
            onClick={() => handleSelectVendor('profile-settings')}
            title={isCompact ? 'Settings' : undefined}
            className={cn(
              'group flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] font-medium transition-colors cursor-pointer',
              vendorNav === 'profile-settings'
                ? 'bg-[#4338CA] text-white'
                : 'text-[#CBD5E1] hover:bg-[#1F2937] hover:text-white',
              isCompact && 'justify-center px-2',
            )}
          >
            <Settings
              className={cn(
                'h-4 w-4 shrink-0',
                vendorNav === 'profile-settings'
                  ? 'text-white'
                  : 'text-[#94A3B8] group-hover:text-white',
              )}
            />
            {!isCompact && <span className="flex-1 text-left truncate">Settings</span>}
          </button>

          <button
            type="button"
            onClick={handleLogoutClick}
            title={isCompact ? 'Logout' : undefined}
            className={cn(
              'group flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] font-medium text-[#FCA5A5] transition-colors hover:bg-[#1F2937] hover:text-[#FECACA] cursor-pointer',
              isCompact && 'justify-center px-2',
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCompact && <span className="flex-1 text-left truncate">Logout</span>}
          </button>

          {isCompact && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              className="flex w-full items-center justify-center rounded-[4px] p-2 text-[#94A3B8] hover:bg-[#1F2937] hover:text-white cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <aside
        className={cn(
          'hidden lg:block shrink-0 border-r border-[#1F2937] transition-all duration-200',
          collapsed ? 'w-16' : 'w-56',
        )}
      >
        <div className="sticky top-0 h-screen">{renderSidebarBody(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/60"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-60 max-w-[80vw] h-full border-r border-[#1F2937]">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  )
}
