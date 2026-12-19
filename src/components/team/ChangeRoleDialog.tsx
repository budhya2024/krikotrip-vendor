import { useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import { useUpdateVendorMember } from '@/api/members'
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
import { Label } from '@/components/ui/input'
import { toUserMessage } from '@/lib/api-error'
import type { VendorMember, VendorMemberRole } from '@/types/api'

interface ChangeRoleDialogProps {
  member: VendorMember
  onClose: () => void
  onChanged: (member: VendorMember) => void
}

export function ChangeRoleDialog({ member, onClose, onChanged }: ChangeRoleDialogProps) {
  const updateMember = useUpdateVendorMember()
  const [role, setRole] = useState<VendorMemberRole>(member.role)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    updateMember.mutate({ memberId: member.id, role }, { onSuccess: onChanged })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Change Role</DialogTitle>
          <DialogDescription>
            {member.name} ({member.email})
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <DialogBody className="space-y-3">
            {updateMember.isError && (
              <ActionNotice tone="error" message={toUserMessage(updateMember.error)} />
            )}
            <div>
              <Label htmlFor="member-role">Role</Label>
              <MemberRoleSelect id="member-role" value={role} onChange={setRole} />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateMember.isPending || role === member.role}
            >
              <Save className="h-3.5 w-3.5" />
              Save Role
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
