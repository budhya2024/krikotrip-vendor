import { useCallback, useEffect, useRef, useState } from 'react'
import { toUserMessage } from '@/lib/api-error'
import type { Notice, NoticeTone } from '@/types'

const DEFAULT_NOTICE_MS = 4000

export function useTimedNotice(durationMs: number = DEFAULT_NOTICE_MS) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const timerRef = useRef<number | null>(null)

  const cancelTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => cancelTimer, [cancelTimer])

  const showNotice = useCallback(
    (tone: NoticeTone, message: string) => {
      cancelTimer()
      setNotice({ tone, message })
      if (tone !== 'error') {
        timerRef.current = window.setTimeout(() => setNotice(null), durationMs)
      }
    },
    [cancelTimer, durationMs],
  )

  const showError = useCallback(
    (error: unknown) => showNotice('error', toUserMessage(error)),
    [showNotice],
  )

  const clearNotice = useCallback(() => {
    cancelTimer()
    setNotice(null)
  }, [cancelTimer])

  return { notice, showNotice, showError, clearNotice }
}
