import { useState, type FormEvent } from 'react'
import { UserPlus } from 'lucide-react'
import { useCreateVendorMember } from '@/api/members'
import { MemberRoleSelect } from '@/components/team/MemberRoleSelect'
import { ActionNotice } from '@/components/shared/ActionNotice'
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
import { Input, Label } from '@/components/ui/input'
import { toUserMessage } from '@/lib/api-error'
import type { VendorMemberInvite, VendorMemberRole } from '@/types/api'

interface InviteMemberDialogProps {
  onClose: () => void
  onInvited: (invite: VendorMemberInvite) => void
}

export function InviteMemberDialog({ onClose, onInvited }: InviteMemberDialogProps) {
  const createMember = useCreateVendorMember()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<VendorMemberRole>('staff')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    createMember.mutate(
      { name: name.trim(), email: email.trim(), role },
      { onSuccess: onInvited },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>
            They join your vendor workspace with the role you choose.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <DialogBody className="space-y-3">
            {createMember.isError && (
              <ActionNotice tone="error" message={toUserMessage(createMember.error)} />
            )}
            <div>
              <Label htmlFor="invite-name">Full Name *</Label>
              <Input
                id="invite-name"
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="invite-email">Email *</Label>
              <Input
                id="invite-email"
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="invite-role">Role *</Label>
              <MemberRoleSelect id="invite-role" value={role} onChange={setRole} />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMember.isPending}>
              <UserPlus className="h-3.5 w-3.5" />
              Send Invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
