import { cn } from '@/lib/cn'

/**
 * TEMPORARY text wordmark for the prototype. Not a final logo — see DESIGN_DIRECTION §2.
 * "Restock" in ink, "Wise" in petrol, with a small saffron bar as the single brand accent.
 */
export function Wordmark({ className, inverse }: { className?: string; inverse?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-title-sm font-semibold tracking-tight', className)}>
      <span aria-hidden className="h-4 w-1 rounded-full bg-saffron-500" />
      <span>
        <span className={inverse ? 'text-white' : 'text-fg'}>Restock</span>
        <span className={inverse ? 'text-petrol-200' : 'text-petrol-600'}>Wise</span>
      </span>
    </span>
  )
}
