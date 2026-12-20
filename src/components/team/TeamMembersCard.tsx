import { useState } from 'react'
import {
  Ban,
  CheckCircle2,
  MoreHorizontal,
  Send,
  Trash2,
  UserCog,
  UserPlus,
} from 'lucide-react'
import {
  useDeleteVendorMember,
  useReinviteVendorMember,
  useUpdateVendorMember,
  useVendorMembers,
} from '@/api/members'
import { ChangeRoleDialog } from '@/components/team/ChangeRoleDialog'
import { InviteLinkDialog } from '@/components/team/InviteLinkDialog'
import { InviteMemberDialog } from '@/components/team/InviteMemberDialog'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable, type ColumnDef } from '@/components/shared/DataTable'
import { ErrorState, LoadingState } from '@/components/shared/QueryState'
import { StatusBadge, type BadgeTone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSession } from '@/context/useApp'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { toUserMessage } from '@/lib/api-error'
import { formatMemberRole, formatMemberStatus } from '@/lib/mappers'
import { formatDate } from '@/lib/utils'
import type { VendorMember, VendorMemberInvite, VendorMemberStatus } from '@/types/api'

type MemberDialog =
  | { kind: 'invite' }
  | { kind: 'invite-link'; invite: VendorMemberInvite }
  | { kind: 'role'; member: VendorMember }
  | { kind: 'remove'; member: VendorMember }

const NO_MEMBERS: VendorMember[] = []

const MEMBER_STATUS_TONES: Record<VendorMemberStatus, BadgeTone> = {
  invited: 'info',
  active: 'success',
  disabled: 'neutral',
}

const describeInvite = (member: VendorMember): string | null => {
  if (member.status !== 'invited') return null
  return member.invitePending ? 'Invite pending' : 'Invite expired'
}

export function TeamMembersCard() {
  const { member: currentMember } = useSession()
  const membersQuery = useVendorMembers(true)
  const updateMember = useUpdateVendorMember()
  const reinviteMember = useReinviteVendorMember()
  const deleteMember = useDeleteVendorMember()
  const { notice, showNotice, showError } = useTimedNotice()
  const [dialog, setDialog] = useState<MemberDialog | null>(null)

  const members = membersQuery.data ?? NO_MEMBERS
  const isMutating = updateMember.isPending || reinviteMember.isPending

  const closeDialog = () => {
    deleteMember.reset()
    setDialog(null)
  }

  const resendInvite = (member: VendorMember) => {
    reinviteMember.mutate(member.id, {
      onSuccess: (invite) => setDialog({ kind: 'invite-link', invite }),
      onError: showError,
    })
  }

  const setMemberStatus = (member: VendorMember, status: 'active' | 'disabled') => {
    updateMember.mutate(
      { memberId: member.id, status },
      {
        onSuccess: (updated) => {
          if (status === 'disabled') {
            showNotice('success', `${member.name} has been disabled.`)
          } else if (updated.status === 'invited') {
            showNotice('info', `${member.name} has not joined yet. Use Send Invite to give them a new link.`)
          } else {
            showNotice('success', `${member.name} can sign in again.`)
          }
        },
        onError: showError,
      },
    )
  }

  const confirmRemove = (member: VendorMember) => {
    deleteMember.mutate(member.id, {
      onSuccess: () => {
        setDialog(null)
        showNotice('success', `${member.name} has been removed from your team.`)
      },
    })
  }

  const renderActions = (member: VendorMember) => {
    const isSelf = member.id === currentMember.id
    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${member.name}`}
            disabled={isMutating}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {member.status === 'invited' && (
            <DropdownMenuItem onSelect={() => resendInvite(member)}>
              <Send className="h-3.5 w-3.5" />
              {member.invitePending ? 'Resend Invite' : 'Send Invite'}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setDialog({ kind: 'role', member })}>
            <UserCog className="h-3.5 w-3.5" />
            Change Role
          </DropdownMenuItem>
          {!isSelf && member.status === 'active' && (
            <DropdownMenuItem onSelect={() => setMemberStatus(member, 'disabled')}>
              <Ban className="h-3.5 w-3.5" />
              Disable
            </DropdownMenuItem>
          )}
          {!isSelf && member.status === 'disabled' && (
            <DropdownMenuItem onSelect={() => setMemberStatus(member, 'active')}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Enable
            </DropdownMenuItem>
          )}
          {!isSelf && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-[#B91C1C] focus:text-[#B91C1C]"
                onSelect={() => setDialog({ kind: 'remove', member })}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  const columns: ColumnDef<VendorMember>[] = [
    {
      key: 'member',
      header: 'Member',
      render: (row) => (
        <div className="min-w-0">
          <span className="block font-medium text-[#0F172A]">
            {row.name}
            {row.id === currentMember.id && (
              <span className="ml-1.5 text-[11px] font-normal text-[#64748B]">(You)</span>
            )}
          </span>
          <span className="block text-[11px] text-[#64748B]">{row.email}</span>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <span className="text-xs text-[#475569]">{formatMemberRole(row.role)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div>
          <StatusBadge status={formatMemberStatus(row.status)} tone={MEMBER_STATUS_TONES[row.status]} />
          {describeInvite(row) && (
            <span className="block text-[11px] text-[#64748B]">{describeInvite(row)}</span>
          )}
        </div>
      ),
    },
    {
      key: 'lastSeen',
      header: 'Last Seen',
      render: (row) => (
        <span className="text-xs text-[#64748B] tabular-nums">{formatDate(row.lastSeenAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: renderActions,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Team Members</CardTitle>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Invite colleagues and manage who can access your vendor workspace
          </p>
        </div>
        <Button type="button" size="sm" onClick={() => setDialog({ kind: 'invite' })}>
          <UserPlus className="h-3.5 w-3.5" />
          Invite Member
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {notice && <ActionNotice tone={notice.tone} message={notice.message} />}
        {membersQuery.isPending ? (
          <LoadingState title="Loading team members" />
        ) : membersQuery.isError ? (
          <ErrorState error={membersQuery.error} onRetry={() => void membersQuery.refetch()} />
        ) : (
          <DataTable
            columns={columns}
            data={members}
            rowKey={(row) => row.id}
            emptyTitle="No team members yet"
            emptyDescription="Invite a colleague to share leads and bookings."
            compact
          />
        )}
      </CardContent>

      {dialog?.kind === 'invite' && (
        <InviteMemberDialog
          onClose={closeDialog}
          onInvited={(invite) => setDialog({ kind: 'invite-link', invite })}
        />
      )}
      {dialog?.kind === 'invite-link' && (
        <InviteLinkDialog invite={dialog.invite} onClose={closeDialog} />
      )}
      {dialog?.kind === 'role' && (
        <ChangeRoleDialog
          member={dialog.member}
          onClose={closeDialog}
          onChanged={(member) => {
            setDialog(null)
            showNotice('success', `${member.name} is now ${formatMemberRole(member.role)}.`)
          }}
        />
      )}
      {dialog?.kind === 'remove' && (
        <ConfirmDialog
          title="Remove Team Member"
          description={`${dialog.member.name} (${dialog.member.email}) will lose access to your vendor workspace.`}
          confirmLabel={
            <>
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </>
          }
          errorMessage={deleteMember.isError ? toUserMessage(deleteMember.error) : null}
          isPending={deleteMember.isPending}
          onConfirm={() => confirmRemove(dialog.member)}
          onClose={closeDialog}
        />
      )}
    </Card>
  )
}
