import * as React from 'react'
import { cn } from '@/lib/utils'

const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('mb-1 block text-xs font-medium text-[#334155]', className)}
    {...props}
  />
))
Label.displayName = 'Label'

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-8 w-full rounded-[4px] border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#4338CA] focus:outline-none focus:ring-1 focus:ring-[#4338CA] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]',
          className,
        )}
        ref={ref}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[76px] w-full rounded-[4px] border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#4338CA] focus:outline-none focus:ring-1 focus:ring-[#4338CA] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]',
          className,
        )}
        ref={ref}
        {...props}
      />
    )
  },
)
Textarea.displayName = 'Textarea'

export { Label, Input, Textarea }
