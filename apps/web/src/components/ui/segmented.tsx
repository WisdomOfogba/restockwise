'use client'

import { cn } from '@/lib/cn'

interface SegmentedProps<T extends string> {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; count?: number }[]
  label: string
  className?: string
}

/** Segmented control — COMPONENT_GUIDELINES §4. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>) {
  return (
    <div role="tablist" aria-label={label} className={cn('flex rounded-md bg-sunken p-1', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-label-sm transition-colors duration-150',
              active ? 'bg-surface font-semibold text-fg shadow-sm' : 'font-medium text-fg-2 hover:text-fg',
            )}
          >
            {o.label}
            {o.count !== undefined && o.count > 0 && (
              <span className={cn('tabular text-micro', active ? 'text-fg-2' : 'text-fg-3')}>{o.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
