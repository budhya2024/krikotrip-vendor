import { createContext, useContext } from 'react'
import type { ThemeMode, VendorNavKey, VendorSession } from '@/types'

export type SessionState =
  | { status: 'loading' }
  | { status: 'signed-out'; message: string | null; sessionEnded: boolean }
  | { status: 'signed-in'; session: VendorSession }

export interface AppContextValue {
  theme: ThemeMode
  toggleTheme: () => void
  sessionState: SessionState
  logoutDialogOpen: boolean
  setLogoutDialogOpen: (open: boolean) => void
  requestLogout: () => void
  confirmLogout: () => void
  isLoggingOut: boolean
  vendorNav: VendorNavKey
  setVendorNav: (nav: VendorNavKey) => void
  selectedLeadId: string | null
  openLeadDetails: (leadId: string) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export function useSession(): VendorSession {
  const { sessionState } = useApp()
  if (sessionState.status !== 'signed-in') {
    throw new Error('useSession must be used inside a signed-in view')
  }
  return sessionState.session
}
