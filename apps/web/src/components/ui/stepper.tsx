'use client'

import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

interface StepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label: string
  size?: 'lg' | 'md'
}

/** Quantity stepper — COMPONENT_GUIDELINES §20. Tap the number to type. */
export function Stepper({ value, onChange, min = 0, max = 99999, label, size = 'lg' }: StepperProps) {
  const btn = size === 'lg' ? 'size-12' : 'size-10'
  return (
    <div className="inline-flex items-center rounded-md border border-line-strong bg-surface" role="group" aria-label={label}>
      <button
        type="button"
        className={cn(btn, 'inline-flex items-center justify-center rounded-l-md text-fg hover:bg-ink-50 active:bg-ink-100 disabled:text-fg-disabled disabled:hover:bg-transparent')}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        <Minus size={size === 'lg' ? 22 : 18} aria-hidden />
      </button>
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={label}
        className={cn(
          'tabular h-full border-x border-line bg-transparent text-center font-semibold text-fg outline-none focus-visible:outline-2 focus-visible:outline-focus',
          size === 'lg' ? 'w-16 text-title-md' : 'w-12 text-title-sm',
        )}
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value.replace(/\D/g, ''), 10)
          onChange(Number.isNaN(n) ? min : Math.min(max, Math.max(min, n)))
        }}
      />
      <button
        type="button"
        className={cn(btn, 'inline-flex items-center justify-center rounded-r-md text-fg hover:bg-ink-50 active:bg-ink-100 disabled:text-fg-disabled disabled:hover:bg-transparent')}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        <Plus size={size === 'lg' ? 22 : 18} aria-hidden />
      </button>
    </div>
  )
}
