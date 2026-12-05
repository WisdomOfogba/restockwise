'use client'

import { Search, X } from 'lucide-react'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

interface SearchFieldProps {
  value: string
  onChange: (v: string) => void
  placeholder: string
  label: string
  className?: string
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { value, onChange, placeholder, label, className },
  ref,
) {
  return (
    <div className={cn('relative', className)}>
      <Search size={20} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-3" aria-hidden />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-md border border-line-strong bg-surface pr-11 pl-10 text-body-lg text-fg placeholder:text-fg-3 focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-fg-2 hover:bg-sunken"
        >
          <X size={20} aria-hidden />
        </button>
      )}
    </div>
  )
})
