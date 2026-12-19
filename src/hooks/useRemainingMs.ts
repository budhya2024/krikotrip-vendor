import { useEffect, useState } from 'react'

const TICK_MS = 1000

export function useRemainingMs(untilIso: string): number {
  const until = new Date(untilIso).getTime()
  const [now, setNow] = useState(() => Date.now())
  const isRunning = until > now

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS)
    return () => window.clearInterval(timer)
  }, [isRunning])

  return Math.max(0, until - now)
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.ceil(remainingMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
