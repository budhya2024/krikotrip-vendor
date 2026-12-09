import { AppShell } from '@/components/layout/AppShell'
import { AppProvider } from '@/context/AppContext'
import { useApp } from '@/context/useApp'
import { CompletedToursPage } from '@/pages/vendor/CompletedToursPage'
import { NotificationsPage } from '@/pages/vendor/NotificationsPage'
import { PaymentsPage } from '@/pages/vendor/PaymentsPage'
import { SettingsPage } from '@/pages/vendor/SettingsPage'
import { TourManagementPage } from '@/pages/vendor/TourManagementPage'
import { LeadDetailsPage } from '@/pages/shared/LeadDetailsPage'
import { VendorDashboardPage } from '@/pages/vendor/VendorDashboardPage'
import { VendorLeadsPage } from '@/pages/vendor/VendorLeadsPage'

function VendorRouter() {
  const { vendorNav, activeVendorId } = useApp()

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
        return <TourManagementPage title="My Bookings" vendorId={activeVendorId} />
      case 'ongoing-tours':
        return (
          <TourManagementPage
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

  return <AppShell>{renderVendorView()}</AppShell>
}

export function App() {
  return (
    <AppProvider>
      <VendorRouter />
    </AppProvider>
  )
}

export default App
