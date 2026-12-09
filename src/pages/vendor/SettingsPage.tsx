import { useState } from 'react'
import { CheckCircle2, Save } from 'lucide-react'
import { useApp } from '@/context/useApp'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'

export function SettingsPage() {
  const { vendors, activeVendorId, updateVendor } = useApp()
  const activeVendor = vendors.find((v) => v.id === activeVendorId) ?? vendors[0]

  const [savedNotice, setSavedNotice] = useState(false)
  const [vendorName, setVendorName] = useState(activeVendor.name)
  const [businessName, setBusinessName] = useState(activeVendor.businessName)
  const [email, setEmail] = useState(activeVendor.email)
  const [phone, setPhone] = useState(activeVendor.phone)
  const [city, setCity] = useState(activeVendor.city)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateVendor({
      ...activeVendor,
      name: vendorName,
      businessName,
      email,
      phone,
      city,
    })
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 3000)
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-[#0F172A]">
          Vendor Profile Settings
        </h1>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-[4px] border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857]">
          <CheckCircle2 className="h-4 w-4" />
          <span>Profile settings updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Agency Information ({activeVendor.id})</CardTitle>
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
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="vp-biz">Business Name</Label>
                <Input
                  id="vp-biz"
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="vp-phone">Phone</Label>
                <Input
                  id="vp-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="vp-city">Base City</Label>
                <Input
                  id="vp-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit">
            <Save className="h-3.5 w-3.5" />
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
