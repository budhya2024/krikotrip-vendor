import { useState, type FormEvent } from 'react'
import { LogIn, UserCheck } from 'lucide-react'
import { useAcceptInvitation, useVendorInvitation } from '@/api/invitations'
import { AuthCard } from '@/components/auth/AuthCard'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { ApiError, toUserMessage } from '@/lib/api-error'
import { formatMemberRole } from '@/lib/mappers'
import type { VendorInvitation } from '@/types/api'

const MIN_PASSWORD_LENGTH = 8
const INVALID_INVITE_MESSAGE = 'This invite link is invalid or was already used.'
const EXPIRED_INVITE_MESSAGE = 'This invite has expired. Ask your administrator for a new link.'

const describeInviteError = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.statusCode === 404) return INVALID_INVITE_MESSAGE
    if (error.statusCode === 410) return EXPIRED_INVITE_MESSAGE
    if (error.statusCode === 401) return 'Incorrect password for this account.'
    if (error.statusCode === 429) return 'Too many attempts. Please try again later.'
    if (error.statusCode === 409) return error.message
  }
  return toUserMessage(error)
}

interface InviteAcceptCardProps {
  token: string
  onAccepted: () => void
  onDismiss: () => void
}

export function InviteAcceptCard({ token, onAccepted, onDismiss }: InviteAcceptCardProps) {
  const invitationQuery = useVendorInvitation(token)

  if (invitationQuery.isPending) {
    return <AuthCard title="Set your password" description="Checking your link..." />
  }

  if (invitationQuery.isError) {
    return (
      <AuthCard
        title="Invite Unavailable"
        description={describeInviteError(invitationQuery.error)}
      >
        <Button onClick={onDismiss} className="mt-5 w-full">
          <LogIn className="h-3.5 w-3.5" />
          Go to Sign In
        </Button>
      </AuthCard>
    )
  }

  if (invitationQuery.data.accessBlockedReason) {
    return (
      <AuthCard
        title={`Invite to ${invitationQuery.data.vendorName}`}
        description="Your invite is valid, but you cannot join yet."
      >
        <ActionNotice tone="info" message={invitationQuery.data.accessBlockedReason} />
        <p className="mt-3 text-xs text-[#64748B]">
          Keep this link. Once KrikoTrip switches your access on, open it again to set your password.
        </p>
      </AuthCard>
    )
  }

  return (
    <InviteAcceptForm
      token={token}
      invitation={invitationQuery.data}
      onAccepted={onAccepted}
    />
  )
}

interface InviteAcceptFormProps {
  token: string
  invitation: VendorInvitation
  onAccepted: () => void
}

function InviteAcceptForm({ token, invitation, onAccepted }: InviteAcceptFormProps) {
  const acceptInvitation = useAcceptInvitation()
  const [name, setName] = useState(invitation.memberName)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  const isNewAccount = !invitation.requiresPassword
  const errorMessage =
    validationError ?? (acceptInvitation.isError ? describeInviteError(acceptInvitation.error) : null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isNewAccount && password !== confirmPassword) {
      setValidationError('Passwords do not match.')
      return
    }
    setValidationError(null)
    acceptInvitation.mutate(
      isNewAccount ? { token, name: name.trim(), password } : { token, password },
      { onSuccess: onAccepted },
    )
  }

  return (
    <AuthCard
      title={isNewAccount ? 'Set your password' : `Join ${invitation.vendorName}`}
      description={
        isNewAccount
          ? `Create a password for your ${invitation.vendorName} partner portal account.`
          : 'This email already has a KrikoTrip account. Enter its password to join.'
      }
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-3 text-left">
        <div className="rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs">
          <span className="block text-[#64748B]">Your login email</span>
          <span className="block font-semibold text-[#0F172A] break-all">{invitation.email}</span>
          <span className="mt-1 block text-[#64748B]">
            Role: {formatMemberRole(invitation.role)} at {invitation.vendorName}
          </span>
        </div>
        {errorMessage && <ActionNotice tone="error" message={errorMessage} />}
        {isNewAccount && (
          <div>
            <Label htmlFor="invite-name">Your Full Name</Label>
            <Input
              id="invite-name"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        )}
        <div>
          <Label htmlFor="invite-password">{isNewAccount ? 'Create Password' : 'Your Current Password'}</Label>
          <Input
            id="invite-password"
            type="password"
            autoComplete={isNewAccount ? 'new-password' : 'current-password'}
            required
            minLength={isNewAccount ? MIN_PASSWORD_LENGTH : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {isNewAccount && (
            <p className="mt-1 text-[11px] text-[#64748B]">At least {MIN_PASSWORD_LENGTH} characters.</p>
          )}
        </div>
        {isNewAccount && (
          <div>
            <Label htmlFor="invite-confirm-password">Type the Password Again</Label>
            <Input
              id="invite-confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
        )}
        <Button type="submit" className="w-full" disabled={acceptInvitation.isPending}>
          <UserCheck className="h-3.5 w-3.5" />
          {acceptInvitation.isPending
            ? 'Please wait...'
            : isNewAccount
              ? 'Set Password and Sign In'
              : 'Sign In and Join'}
        </Button>
        {isNewAccount && (
          <p className="text-center text-[11px] text-[#64748B]">
            Next time, sign in on this portal with your email and this password.
          </p>
        )}
      </form>
    </AuthCard>
  )
}
