import * as React from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, onMouseMove, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
    onMouseMove?.(e)
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        'group/card relative overflow-hidden rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#FFF8EC] shadow-[0_4px_20px_rgba(0,0,0,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD54F]/40 hover:bg-[#2A1D1B]/95 hover:shadow-[0_10px_30px_rgba(0,0,0,0.48)]',
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          background:
            'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255, 213, 79, 0.08), transparent 70%)',
        }}
      />
      <div className="relative z-[1]">{children}</div>
    </div>
  )
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col space-y-1.5 p-5', className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-base font-semibold leading-snug tracking-tight text-[#FFF8EC]', className)}
      {...props}
    />
  )
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-[#C8C0B8]', className)} {...props} />
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 pb-5', className)} {...props} />
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex items-center px-5 pb-5 pt-0', className)} {...props} />
}

