import { useState, type ReactNode } from 'react'
import { Header } from './Header'
import { MobileBottomNav } from './MobileBottomNav'
import { Sidebar } from './Sidebar'

export function AppShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen w-full bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <Header onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-3 pb-20 sm:p-4 sm:pb-20 lg:p-6 lg:pb-6">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
        <MobileBottomNav onOpenMore={() => setMobileOpen(true)} />
      </div>
    </div>
  )
}
