import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'destructive-secondary'
type Size = 'xl' | 'lg' | 'md' | 'sm'

const variants: Record<Variant, string> = {
  primary:
    'bg-petrol-600 text-white hover:bg-petrol-700 active:bg-petrol-800 disabled:bg-ink-100 disabled:text-fg-disabled',
  secondary:
    'bg-surface text-fg border border-line-strong hover:bg-ink-50 active:bg-ink-100 disabled:border-ink-200 disabled:text-fg-disabled',
  tertiary: 'bg-transparent text-link hover:bg-sunken active:bg-line disabled:text-fg-disabled',
  destructive: 'bg-critical text-white hover:bg-critical-hover disabled:bg-ink-100 disabled:text-fg-disabled',
  'destructive-secondary':
    'bg-surface text-critical border border-critical-line hover:bg-critical-bg disabled:text-fg-disabled',
}

const sizes: Record<Size, string> = {
  xl: 'h-14 px-5 text-label-md gap-2',
  lg: 'h-12 px-4 text-label-md gap-2',
  md: 'h-10 px-4 text-label-sm gap-2',
  sm: 'h-9 px-3 text-label-sm gap-1.5',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'lg', icon, block, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-md font-semibold transition-colors duration-150',
        variants[variant],
        sizes[size],
        // A block button fills the row but may shrink beside siblings (e.g. "Go back" + "Record sale
        // anyway"); a normal button keeps its intrinsic width.
        block ? 'w-full min-w-0' : 'shrink-0',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
})

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  size?: 'md' | 'lg'
}

/** Icon-only control: always carries an accessible name. 48×48 hit area by default. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'lg', className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md text-fg-2 transition-colors duration-150 hover:bg-sunken hover:text-fg active:bg-line disabled:text-fg-disabled disabled:hover:bg-transparent',
        size === 'lg' ? 'size-12' : 'size-10',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
})
