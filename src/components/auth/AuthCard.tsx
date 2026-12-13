import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  description: string
  children?: ReactNode
}

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
      <div className="w-full max-w-sm rounded-[4px] border border-[#E2E8F0] bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#4338CA] text-white font-semibold text-sm">
          KT
        </div>
        <h1 className="mt-4 text-base font-semibold text-[#0F172A]">{title}</h1>
        <p className="mt-1 text-xs text-[#64748B]">{description}</p>
        {children}
      </div>
    </div>
  )
}
