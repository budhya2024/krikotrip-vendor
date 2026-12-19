import { useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import { useRecordCollection, useUpdateCollection } from '@/api/payments'
import { PaymentMethodSelect } from '@/components/payments/PaymentMethodSelect'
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
import { Input, Label, Textarea } from '@/components/ui/input'
import { toUserMessage } from '@/lib/api-error'
import {
  dateTimeLocalToIso,
  paiseToRupeesInput,
  rupeesToPaise,
  toDateTimeLocalValue,
} from '@/lib/utils'
import type { PaymentEntry, PaymentMethod } from '@/types/api'

interface CollectionFormDialogProps {
  bookingId: string
  entry: PaymentEntry | null
  defaultCollectorName: string
  onClose: () => void
  onSaved: (message: string) => void
}

const MIN_COLLECTOR_NAME_LENGTH = 2
const INVALID_AMOUNT_MESSAGE = 'Enter the amount in rupees, for example 2500 or 2500.50.'
const INVALID_DATE_MESSAGE = 'Enter the date and time the money was received.'
const SHORT_COLLECTOR_MESSAGE = 'Collected by needs at least 2 characters.'

const optionalText = (value: string): string | null => value.trim() || null

export function CollectionFormDialog({
  bookingId,
  entry,
  defaultCollectorName,
  onClose,
  onSaved,
}: CollectionFormDialogProps) {
  const recordCollection = useRecordCollection(bookingId)
  const updateCollection = useUpdateCollection(bookingId)
  const [amount, setAmount] = useState(entry ? paiseToRupeesInput(entry.amountPaise) : '')
  const [method, setMethod] = useState<PaymentMethod>(entry?.method ?? 'cash')
  const [initialReceivedAt] = useState(() =>
    toDateTimeLocalValue(entry ? new Date(entry.receivedAt) : new Date()),
  )
  const [receivedAt, setReceivedAt] = useState(initialReceivedAt)
  const [collectorName, setCollectorName] = useState(entry?.handledByName ?? defaultCollectorName)
  const [reference, setReference] = useState(entry?.reference ?? '')
  const [note, setNote] = useState(entry?.note ?? '')
  const [formError, setFormError] = useState<string | null>(null)

  const mutation = entry ? updateCollection : recordCollection
  const errorMessage = formError ?? (mutation.isError ? toUserMessage(mutation.error) : null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const amountPaise = rupeesToPaise(amount)
    if (amountPaise === null) {
      setFormError(INVALID_AMOUNT_MESSAGE)
      return
    }
    const receivedAtIso =
      entry && receivedAt === initialReceivedAt ? entry.receivedAt : dateTimeLocalToIso(receivedAt)
    if (receivedAtIso === null) {
      setFormError(INVALID_DATE_MESSAGE)
      return
    }
    const handledByName = collectorName.trim()
    if (handledByName && handledByName.length < MIN_COLLECTOR_NAME_LENGTH) {
      setFormError(SHORT_COLLECTOR_MESSAGE)
      return
    }
    setFormError(null)

    const fields = {
      amountPaise,
      method,
      receivedAt: receivedAtIso,
      reference: optionalText(reference),
      note: optionalText(note),
    }

    if (entry) {
      updateCollection.mutate(
        { paymentId: entry.id, ...fields, handledByName: handledByName || undefined },
        { onSuccess: () => onSaved(`Collection ${entry.receiptNumber} updated.`) },
      )
      return
    }
    recordCollection.mutate(
      { ...fields, handledByName: handledByName || null },
      {
        onSuccess: () =>
          onSaved('Collection recorded. It is awaiting KrikoTrip confirmation.'),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {entry ? `Edit Collection (${entry.receiptNumber})` : 'Record Collection'}
          </DialogTitle>
          <DialogDescription>
            Money you collected from the customer. KrikoTrip confirms it before it counts as paid.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <DialogBody className="space-y-3">
            {errorMessage && <ActionNotice tone="error" message={errorMessage} />}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="collection-amount">Amount (₹) *</Label>
                <Input
                  id="collection-amount"
                  inputMode="decimal"
                  required
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="collection-method">Method *</Label>
                <PaymentMethodSelect id="collection-method" value={method} onChange={setMethod} />
              </div>
              <div>
                <Label htmlFor="collection-received-at">Received On *</Label>
                <Input
                  id="collection-received-at"
                  type="datetime-local"
                  required
                  max={toDateTimeLocalValue(new Date())}
                  value={receivedAt}
                  onChange={(e) => setReceivedAt(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="collection-collector">Collected By</Label>
                <Input
                  id="collection-collector"
                  maxLength={120}
                  value={collectorName}
                  onChange={(e) => setCollectorName(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="collection-reference">Reference</Label>
              <Input
                id="collection-reference"
                maxLength={120}
                placeholder="UPI transaction ID, UTR or cheque number"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="collection-note">Note</Label>
              <Textarea
                id="collection-note"
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              <Save className="h-3.5 w-3.5" />
              {entry ? 'Save Changes' : 'Record Collection'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
