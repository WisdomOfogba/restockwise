'use client'

import { cn } from '@/lib/cn'

/** Switch row — COMPONENT_GUIDELINES §7. Whole row is the hit area. */
export function SwitchRow({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-ink-50"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-label-md font-medium text-fg">{label}</span>
        {description && <span className="block text-body-sm text-fg-2">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150',
          checked ? 'bg-petrol-600' : 'bg-ink-400',
        )}
      >
        <span
          className={cn(
            'absolute size-5 rounded-full bg-white shadow-sm transition-transform duration-150',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </span>
    </button>
  )
}
