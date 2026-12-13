const DEFAULT_API_URL = 'http://localhost:4000'

const readApiUrl = (): string => {
  const configured = import.meta.env.VITE_API_URL?.trim()
  const url = configured || DEFAULT_API_URL
  return url.replace(/\/+$/, '')
}

export const env = {
  VITE_API_URL: readApiUrl(),
} as const
