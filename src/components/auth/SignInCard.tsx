import { useState, type FormEvent } from 'react'
import { LogIn } from 'lucide-react'
import { useSignIn } from '@/api/auth'
import { AuthCard } from '@/components/auth/AuthCard'
import { ActionNotice } from '@/components/shared/ActionNotice'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { ApiError, CONNECTION_ERROR_MESSAGE } from '@/lib/api-error'

interface SignInCardProps {
  sessionEnded: boolean
  sessionMessage: string | null
}

const describeSignInError = (error: unknown): string => {
  if (!(error instanceof ApiError) || error.statusCode === 0) return CONNECTION_ERROR_MESSAGE
  if (error.statusCode === 401) return 'Invalid email or password.'
  if (error.statusCode === 429) return 'Too many attempts. Please try again later.'
  if (error.statusCode === 403) return error.message
  return error.message || 'Unable to sign in. Please try again.'
}

export function SignInCard({ sessionEnded, sessionMessage }: SignInCardProps) {
  const signIn = useSignIn()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const errorMessage = signIn.isError ? describeSignInError(signIn.error) : sessionMessage

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    signIn.mutate({ email: email.trim(), password })
  }

  return (
    <AuthCard
      title={sessionEnded ? 'Signed Out' : 'Sign In'}
      description={
        sessionEnded
          ? 'Your KrikoTrip Vendor Portal session has ended.'
          : 'Sign in to your KrikoTrip Vendor Portal.'
      }
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-3 text-left">
        {errorMessage && <ActionNotice tone="error" message={errorMessage} />}
        <div>
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="signin-password">Password</Label>
          <Input
            id="signin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <Button type="submit" className="w-full" disabled={signIn.isPending}>
          <LogIn className="h-3.5 w-3.5" />
          {sessionEnded ? 'Sign Back In' : 'Sign In'}
        </Button>
      </form>
    </AuthCard>
  )
}
