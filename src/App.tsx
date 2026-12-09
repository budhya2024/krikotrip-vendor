import { LogIn, LogOut } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { AppProvider } from '@/context/AppContext'
import { useApp } from '@/context/useApp'
import { CompletedToursPage } from '@/pages/vendor/CompletedToursPage'
import { LeadDetailsPage } from '@/pages/shared/LeadDetailsPage'
import { NotificationsPage } from '@/pages/vendor/NotificationsPage'
import { PaymentsPage } from '@/pages/vendor/PaymentsPage'
import { SettingsPage } from '@/pages/vendor/SettingsPage'
import { TourManagementPage } from '@/pages/vendor/TourManagementPage'
import { VendorDashboardPage } from '@/pages/vendor/VendorDashboardPage'
import { VendorLeadsPage } from '@/pages/vendor/VendorLeadsPage'

function VendorRouter() {
  const {
    vendorNav,
    activeVendorId,
    isSignedOut,
    logoutDialogOpen,
    setLogoutDialogOpen,
    confirmLogout,
    signInDemo,
  } = useApp()

  if (isSignedOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
        <div className="w-full max-w-sm rounded-[4px] border border-[#E2E8F0] bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#4338CA] text-white font-semibold text-sm">
            KT
          </div>
          <h1 className="mt-4 text-base font-semibold text-[#0F172A]">
            Signed Out
          </h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Your KrikoTrip Vendor Portal session has ended.
          </p>
          <Button onClick={signInDemo} className="mt-5 w-full">
            <LogIn className="h-3.5 w-3.5" />
            Sign Back In
          </Button>
        </div>
      </div>
    )
  }

  const renderVendorView = () => {
    switch (vendorNav) {
      case 'dashboard':
        return <VendorDashboardPage />
      case 'new-leads':
        return <VendorLeadsPage mode="new" />
      case 'accepted-leads':
        return <VendorLeadsPage mode="accepted" />
      case 'rejected-leads':
        return <VendorLeadsPage mode="rejected" />
      case 'my-bookings':
        return (
          <TourManagementPage
            key="my-bookings"
            title="My Bookings"
            vendorId={activeVendorId}
          />
        )
      case 'ongoing-tours':
        return (
          <TourManagementPage
            key="ongoing-tours"
            title="Ongoing Tours"
            vendorId={activeVendorId}
            initialTourStatus="Ongoing"
          />
        )
      case 'completed-tours':
        return <CompletedToursPage vendorId={activeVendorId} />
      case 'payment-history':
        return <PaymentsPage vendorId={activeVendorId} title="Payment History" />
      case 'notifications':
        return <NotificationsPage />
      case 'profile-settings':
        return <SettingsPage />
      case 'lead-details':
        return <LeadDetailsPage />
      default:
        return <VendorDashboardPage />
    }
  }

  return (
    <>
      <AppShell>{renderVendorView()}</AppShell>

      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Logout</DialogTitle>
            <DialogDescription>
              Are you sure you want to log out of your vendor workspace?
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="py-3 text-xs text-[#475569]">
            You can sign back in anytime to manage your leads and active tours.
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLogoutDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={confirmLogout}>
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function App() {
  return (
    <AppProvider>
      <VendorRouter />
    </AppProvider>
  )
}

export default App
