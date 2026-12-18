import * as React from 'react'
import { cn } from '@/lib/utils'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-9 w-full rounded-lg border border-[rgba(255,213,79,0.2)] bg-[#140F11] px-3 py-1.5 text-sm text-[#FFF8EC] placeholder:text-[#958B83] focus:border-[#FFD54F] focus:outline-none focus:ring-2 focus:ring-[#FFD54F]/20 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      'flex min-h-[96px] w-full rounded-lg border border-[rgba(255,213,79,0.2)] bg-[#140F11] px-3 py-2 text-sm text-[#FFF8EC] placeholder:text-[#958B83] focus:border-[#FFD54F] focus:outline-none focus:ring-2 focus:ring-[#FFD54F]/20 disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    ref={ref}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex h-9 w-full rounded-lg border border-[rgba(255,213,79,0.2)] bg-[#140F11] px-3 py-1.5 text-sm text-[#FFF8EC] focus:border-[#FFD54F] focus:outline-none focus:ring-2 focus:ring-[#FFD54F]/20 disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  >
    {children}
  </select>
))
Select.displayName = 'Select'

