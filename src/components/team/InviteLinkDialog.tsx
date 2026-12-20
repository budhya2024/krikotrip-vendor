import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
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
import { formatDateTime, formatMemberRole } from '@/lib/mappers'
import type { VendorMemberInvite } from '@/types/api'

interface InviteLinkDialogProps {
  invite: VendorMemberInvite
  onClose: () => void
}

type CopyState = 'idle' | 'copied' | 'failed'

export function InviteLinkDialog({ invite, onClose }: InviteLinkDialogProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Invite Link</DialogTitle>
          <DialogDescription>
            {invite.emailSent
              ? `We emailed this link to ${invite.member.email}. You can also copy it and send it on WhatsApp.`
              : `Copy this link and send it to ${invite.member.name} by WhatsApp or email.`}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <div className="grid grid-cols-2 gap-3 rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
            <div>
              <span className="block text-[#64748B]">Member</span>
              <span className="font-medium text-[#0F172A]">{invite.member.name}</span>
              <span className="block text-[#475569]">{invite.member.email}</span>
            </div>
            <div>
              <span className="block text-[#64748B]">Role</span>
              <span className="font-medium text-[#0F172A]">
                {formatMemberRole(invite.member.role)}
              </span>
              {invite.member.inviteExpiresAt && (
                <span className="block text-[#475569]">
                  Expires {formatDateTime(invite.member.inviteExpiresAt)}
                </span>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="invite-link">Invite Link</Label>
            <div className="flex gap-2">
              <Input
                id="invite-link"
                readOnly
                value={invite.inviteUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="font-mono"
              />
              <Button type="button" onClick={() => void copyLink(invite.inviteUrl)}>
                {copyState === 'copied' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copyState === 'copied' ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </div>
          {copyState === 'failed' && (
            <ActionNotice
              tone="error"
              message="Could not copy automatically. Select the link and copy it manually."
            />
          )}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
