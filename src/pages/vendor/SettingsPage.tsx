import { useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import { useUpdateVendorProfile } from '@/api/vendor'
import { useSession } from '@/context/useApp'
import { useTimedNotice } from '@/hooks/useTimedNotice'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { TeamMembersCard } from '@/components/team/TeamMembersCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'

export function SettingsPage() {
  const { vendor: activeVendor, canManageProfile } = useSession()
  const updateProfile = useUpdateVendorProfile()
  const { notice, showNotice, showError } = useTimedNotice(3000)

  const [vendorName, setVendorName] = useState(activeVendor.name)
  const [businessName, setBusinessName] = useState(activeVendor.businessName)
  const [email, setEmail] = useState(activeVendor.email)
  const [phone, setPhone] = useState(activeVendor.phone)
  const [city, setCity] = useState(activeVendor.city)

  const isReadOnly = !canManageProfile || updateProfile.isPending

  const handleSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!canManageProfile) return
    updateProfile.mutate(
      {
        contactPerson: vendorName.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: city.trim(),
      },
      {
        onSuccess: () => showNotice('success', 'Profile settings updated successfully.'),
        onError: showError,
      },
    )
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
          Vendor Profile Settings
        </h1>
      </div>

      {notice && <ActionNotice tone={notice.tone} message={notice.message} />}

      <form onSubmit={handleSave} className="space-y-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Agency Information ({activeVendor.code})</CardTitle>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Primary point of contact shown to travellers and operations
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="vp-name">Contact Name</Label>
                <Input
                  id="vp-name"
                  required
                  disabled={isReadOnly}
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="vp-biz">Business Name</Label>
                <Input
                  id="vp-biz"
                  required
                  disabled={isReadOnly}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="vp-email">Email</Label>
                <Input
                  id="vp-email"
                  type="email"
                  required
                  disabled={isReadOnly}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="vp-phone">Phone</Label>
                <Input
                  id="vp-phone"
                  required
                  disabled={isReadOnly}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="vp-city">Base City</Label>
                <Input
                  id="vp-city"
                  required
                  disabled={isReadOnly}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isReadOnly}>
            <Save className="h-3.5 w-3.5" />
            Save Profile
          </Button>
        </div>
      </form>

      {canManageProfile && <TeamMembersCard />}
    </div>
  )
}
