import { useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSignOut } from '@/api/auth'
import { clearVendorSession, hasVendorSession, useVendorSessionQuery } from '@/api/vendor'
import { AppContext, type SessionState } from '@/context/useApp'
import { toUserMessage } from '@/lib/api-error'
import { onSessionExpired } from '@/lib/session-events'
import type { ThemeMode, VendorNavKey } from '@/types'

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  const saved = window.localStorage.getItem('krikotrip-theme')
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const sessionQuery = useVendorSessionQuery()
  const signOut = useSignOut()

  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [sessionEnded, setSessionEnded] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [vendorNav, setVendorNav] = useState<VendorNavKey>('dashboard')
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    window.localStorage.setItem('krikotrip-theme', theme)
  }, [theme])

  useEffect(
    () =>
      onSessionExpired(() => {
        if (hasVendorSession(queryClient)) {
          setSessionEnded(true)
        }
        clearVendorSession(queryClient)
      }),
    [queryClient],
  )

  const sessionState: SessionState = (() => {
    if (sessionQuery.isPending) return { status: 'loading' }
    if (sessionQuery.isError) {
      return {
        status: 'signed-out',
        message: toUserMessage(sessionQuery.error),
        sessionEnded: false,
      }
    }
    if (sessionQuery.data) return { status: 'signed-in', session: sessionQuery.data }
    return { status: 'signed-out', message: null, sessionEnded }
  })()

  const isSignedIn = sessionState.status === 'signed-in'
  const [wasSignedIn, setWasSignedIn] = useState(isSignedIn)
  if (wasSignedIn !== isSignedIn) {
    setWasSignedIn(isSignedIn)
    setVendorNav('dashboard')
    setSelectedLeadId(null)
    setLogoutDialogOpen(false)
    if (isSignedIn) setSessionEnded(false)
  }

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const requestLogout = () => {
    setLogoutDialogOpen(true)
  }

  const confirmLogout = () => {
    setSessionEnded(true)
    signOut.mutate()
  }

  const openLeadDetails = (leadId: string) => {
    setSelectedLeadId(leadId)
    setVendorNav('lead-details')
  }

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        sessionState,
        logoutDialogOpen,
        setLogoutDialogOpen,
        requestLogout,
        confirmLogout,
        isLoggingOut: signOut.isPending,
        vendorNav,
        setVendorNav,
        selectedLeadId,
        openLeadDetails,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
