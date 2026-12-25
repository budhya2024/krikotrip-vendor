import { useState, type FormEvent } from 'react'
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
import { Label, Textarea } from '@/components/ui/input'

interface ReasonDialogProps {
  title: string
  description: string
  fieldId: string
  fieldLabel: string
  placeholder: string
  confirmLabel: string
  minLength: number
  maxLength: number
  isPending: boolean
  onSubmit: (reason: string) => void
  onClose: () => void
}

export function ReasonDialog({
  title,
  description,
  fieldId,
  fieldLabel,
  placeholder,
  confirmLabel,
  minLength,
  maxLength,
  isPending,
  onSubmit,
  onClose,
}: ReasonDialogProps) {
  const [reason, setReason] = useState('')
  const trimmedReason = reason.trim()
  const isReasonValid = trimmedReason.length >= minLength

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isReasonValid) onSubmit(trimmedReason)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <DialogBody>
            <Label htmlFor={fieldId}>{fieldLabel}</Label>
            <Textarea
              id={fieldId}
              required
              minLength={minLength}
              maxLength={maxLength}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={placeholder}
            />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending || !isReasonValid}>
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
