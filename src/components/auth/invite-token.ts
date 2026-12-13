const INVITE_QUERY_PARAM = 'invite'
const ACCEPT_INVITE_PATH = '/accept-invite'
const ACCEPT_INVITE_TOKEN_PARAM = 'token'

export function readInviteToken(): string | null {
  const params = new URLSearchParams(window.location.search)
  const inviteToken = params.get(INVITE_QUERY_PARAM)
  if (inviteToken) return inviteToken
  if (window.location.pathname.replace(/\/+$/, '') === ACCEPT_INVITE_PATH) {
    return params.get(ACCEPT_INVITE_TOKEN_PARAM)
  }
  return null
}

export function clearInviteTokenFromUrl(): void {
  window.history.replaceState(null, '', '/')
}
