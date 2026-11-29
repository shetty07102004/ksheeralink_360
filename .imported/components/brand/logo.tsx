import { cn } from '@/lib/utils'

export function Logo({
  className,
  showText = true,
  tone = 'default',
}: {
  className?: string
  showText?: boolean
  tone?: 'default' | 'invert'
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-5"
          aria-hidden="true"
        >
          <path
            d="M7 3.5c0 2 1.5 3 1.5 5S7 12 7 12s3 .5 5 .5 5-.5 5-.5-1.5-1.5-1.5-3.5 1.5-3 1.5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 12h13l-1.2 6.2a2 2 0 0 1-2 1.6H8.7a2 2 0 0 1-2-1.6L5.5 12Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="16" r="1.6" fill="currentColor" />
        </svg>
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[15px] font-bold tracking-tight',
              tone === 'invert' ? 'text-sidebar-foreground' : 'text-foreground',
            )}
          >
            KsheeraLink <span className="text-accent">360</span>
          </span>
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em]',
              tone === 'invert' ? 'text-sidebar-foreground/60' : 'text-muted-foreground',
            )}
          >
            Digital dairy platform
          </span>
        </div>
      )}
    </div>
  )
}
