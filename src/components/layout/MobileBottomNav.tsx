import { Briefcase, Inbox, LayoutDashboard, MapPin, Menu } from 'lucide-react'
import { useApp } from '@/context/useApp'
import { cn } from '@/lib/utils'
import type { VendorNavKey } from '@/types'

interface MobileBottomNavProps {
  onOpenMore: () => void
}

export function MobileBottomNav({ onOpenMore }: MobileBottomNavProps) {
  const { vendorNav, setVendorNav, leads, activeVendorId } = useApp()

  const newLeadsCount = leads.filter(
    (l) => l.assignedVendorId === activeVendorId && l.status === 'Assigned',
  ).length

  const items: {
    key: VendorNavKey
    label: string
    icon: typeof LayoutDashboard
    badge?: number
  }[] = [
    { key: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { key: 'new-leads', label: 'Leads', icon: Inbox, badge: newLeadsCount || undefined },
    { key: 'my-bookings', label: 'Bookings', icon: Briefcase },
    { key: 'ongoing-tours', label: 'Tours', icon: MapPin },
  ]

  const isMoreActive =
    vendorNav === 'accepted-leads' ||
    vendorNav === 'rejected-leads' ||
    vendorNav === 'completed-tours' ||
    vendorNav === 'payment-history' ||
    vendorNav === 'notifications' ||
    vendorNav === 'profile-settings'

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-5 border-t border-[#E2E8F0] bg-white lg:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon
        const active =
          vendorNav === item.key ||
          (vendorNav === 'lead-details' && item.key === 'new-leads')

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => setVendorNav(item.key)}
            className={cn(
              'relative flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors cursor-pointer',
              active ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#0F172A]',
            )}
          >
            {active && (
              <span className="absolute top-0 h-0.5 w-8 rounded-[2px] bg-[#4338CA]" />
            )}
            <div className="relative">
              <Icon className="h-4 w-4" />
              {item.badge !== undefined && (
                <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-[4px] bg-[#DC2626] px-1 text-[9px] font-semibold text-white tabular-nums">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="truncate">{item.label}</span>
          </button>
        )
      })}

      <button
        type="button"
        onClick={onOpenMore}
        className={cn(
          'relative flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors cursor-pointer',
          isMoreActive ? 'text-[#4338CA]' : 'text-[#64748B] hover:text-[#0F172A]',
        )}
      >
        {isMoreActive && (
          <span className="absolute top-0 h-0.5 w-8 rounded-[2px] bg-[#4338CA]" />
        )}
        <Menu className="h-4 w-4" />
        <span>More</span>
      </button>
    </nav>
  )
}
