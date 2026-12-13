import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { AuthCard } from '@/components/auth/AuthCard'
import { InviteAcceptCard } from '@/components/auth/InviteAcceptCard'
import { clearInviteTokenFromUrl, readInviteToken } from '@/components/auth/invite-token'
import { SignInCard } from '@/components/auth/SignInCard'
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
    sessionState,
    logoutDialogOpen,
    setLogoutDialogOpen,
    confirmLogout,
    isLoggingOut,
  } = useApp()
  const [inviteToken, setInviteToken] = useState(readInviteToken)

  const leaveInvite = () => {
    clearInviteTokenFromUrl()
    setInviteToken(null)
  }

  if (inviteToken) {
    return (
      <InviteAcceptCard token={inviteToken} onAccepted={leaveInvite} onDismiss={leaveInvite} />
    )
  }

  if (sessionState.status === 'loading') {
    return <AuthCard title="KrikoTrip Vendor Portal" description="Restoring your session..." />
  }

  if (sessionState.status === 'signed-out') {
    return (
      <SignInCard
        sessionEnded={sessionState.sessionEnded}
        sessionMessage={sessionState.message}
      />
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
          />
        )
      case 'ongoing-tours':
        return (
          <TourManagementPage
            key="ongoing-tours"
            title="Ongoing Tours"
            tourStatus="ongoing"
          />
        )
      case 'completed-tours':
        return <CompletedToursPage />
      case 'payment-history':
        return <PaymentsPage title="Payment History" />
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
            <Button
              type="button"
              variant="destructive"
              onClick={confirmLogout}
              disabled={isLoggingOut}
            >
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
