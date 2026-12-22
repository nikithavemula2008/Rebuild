import { cn } from '@/lib/utils'

interface BrandLogoProps {
  /** Tailwind size classes, e.g. "h-9 w-9". */
  className?: string
}

/** The REBUILT lightbulb mark (cream rounded tile, so it reads on the dark theme). */
export function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}logo.png`}
      alt="REBUILT logo"
      width={192}
      height={192}
      className={cn('shrink-0 rounded-xl', className)}
    />
  )
}
