import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD54F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#100D0E] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-[#FFD54F] text-[#141008] hover:bg-[#FFE082] shadow-[0_0_20px_rgba(255,213,79,0.18)]',
        secondary: 'bg-[#059669] text-white hover:bg-[#047857] shadow-xs',
        outline:
          'border border-[rgba(255,213,79,0.22)] bg-[#211719] text-[#FFF8EC] hover:border-[#FFD54F]/50 hover:bg-[#2A1D1B]',
        ghost: 'text-[#C8C0B8] hover:bg-[#2A1D1B] hover:text-[#FFF8EC]',
        destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-xs',
        soft: 'bg-[#FFD54F]/12 text-[#FFE082] hover:bg-[#FFD54F]/20',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-lg px-5 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  },
)
Button.displayName = 'Button'

