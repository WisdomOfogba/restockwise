'use client'

import { cn } from '@/lib/cn'

/** Single-select filter chips in a horizontally scrolling row — COMPONENT_GUIDELINES §5. */
export function FilterChips<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; count?: number }[]
  label: string
  className?: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-label-sm whitespace-nowrap transition-colors duration-150',
              active
                ? 'border-petrol-600 bg-petrol-600 font-semibold text-white'
                : 'border-line-strong bg-surface font-medium text-fg hover:bg-ink-50',
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <span className={cn('tabular text-micro', active ? 'text-petrol-100' : 'text-fg-3')}>{o.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
