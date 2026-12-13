import { AlertTriangle, Loader2 } from 'lucide-react'
import { EmptyState } from '@/components/shared/EmptyState'
import { toUserMessage } from '@/lib/api-error'

interface LoadingStateProps {
  title: string
  className?: string
}

export function LoadingState({ title, className }: LoadingStateProps) {
  return (
    <EmptyState
      icon={Loader2}
      title={title}
      description="Fetching the latest data from KrikoTrip."
      className={className}
    />
  )
}

interface ErrorStateProps {
  error: unknown
  onRetry: () => void
  className?: string
}

export function ErrorState({ error, onRetry, className }: ErrorStateProps) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="Unable to load this view"
      description={toUserMessage(error)}
      actionLabel="Try Again"
      onAction={onRetry}
      className={className}
    />
  )
}
