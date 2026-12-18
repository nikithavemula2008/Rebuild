import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#FFD54F]/30 bg-[#FFD54F]/12 text-[#FFD54F]',
        emerald: 'border-emerald-200 bg-emerald-50 text-[#059669]',
        amber: 'border-amber-200 bg-amber-50 text-amber-700',
        sky: 'border-sky-200 bg-sky-50 text-sky-700',
        slate: 'border-[rgba(255,213,79,0.18)] bg-[#2A1D1B] text-[#E7E0D6]',
        outline: 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8]',
        red: 'border-red-200 bg-red-50 text-red-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />
}

