import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { describeMemberRole, formatMemberRole, MEMBER_ROLES } from '@/lib/mappers'
import type { VendorMemberRole } from '@/types/api'

interface MemberRoleSelectProps {
  id: string
  value: VendorMemberRole
  onChange: (role: VendorMemberRole) => void
  disabled?: boolean
}

export function MemberRoleSelect({ id, value, onChange, disabled }: MemberRoleSelectProps) {
  const selectRole = (next: string) => {
    const role = MEMBER_ROLES.find((candidate) => candidate === next)
    if (role) onChange(role)
  }

  return (
    <>
      <Select value={value} onValueChange={selectRole} disabled={disabled}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MEMBER_ROLES.map((role) => (
            <SelectItem key={role} value={role}>
              {formatMemberRole(role)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="mt-1 text-[11px] text-[#64748B]">{describeMemberRole(value)}</p>
    </>
  )
}
