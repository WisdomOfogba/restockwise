import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function SectionHeader({ title, action, className, id }: { title: string; action?: ReactNode; className?: string; id?: string }) {
  return (
    <div className={cn('flex min-h-10 items-center justify-between gap-3', className)}>
      <h2 id={id} className="text-title-sm font-semibold text-fg">
        {title}
      </h2>
      {action}
    </div>
  )
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-title-lg font-semibold text-fg">{title}</h1>
        {subtitle && <p className="mt-0.5 text-body-sm text-fg-2">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/** Plain bordered surface. Used sparingly — most content sits in lists, not cards. */
export function Panel({ children, className, as: Tag = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div'; 'aria-labelledby'?: string }) {
  return (
    <Tag className={cn('rounded-lg border border-line bg-surface', className)} {...rest}>
      {children}
    </Tag>
  )
}

export function SampleDataNote({ className }: { className?: string }) {
  return (
    <p className={cn('text-caption text-fg-3', className)}>
      Prototype · all products, prices and sales are illustrative sample data.
    </p>
  )
}
