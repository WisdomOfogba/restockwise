import { CircleAlert, CircleDashed, TriangleAlert } from 'lucide-react'
import { formatDaysLeft } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { Recommendation } from '@/prototype/restock'
import type { Product } from '@/prototype/sample-data'

/** Status line: icon + words, never colour alone — DESIGN_SYSTEM §3.4. */
export function StockStatus({ rec, product, className }: { rec: Recommendation; product: Product; className?: string }) {
  const base = 'inline-flex items-center gap-1 text-body-sm'
  switch (rec.health) {
    case 'out':
      return (
        <span className={cn(base, 'font-medium text-critical', className)}>
          <CircleAlert size={16} aria-hidden /> Out of stock
        </span>
      )
    case 'count-required':
      return (
        <span className={cn(base, 'font-medium text-critical', className)}>
          <CircleAlert size={16} aria-hidden /> Stock count required
        </span>
      )
    case 'low':
      return (
        <span className={cn(base, 'font-medium text-warning', className)}>
          <TriangleAlert size={16} aria-hidden /> Low · {formatDaysLeft(rec.daysLeft)}
        </span>
      )
    case 'learning-low':
      return (
        <span className={cn(base, 'font-medium text-warning', className)}>
          <TriangleAlert size={16} aria-hidden /> Low · below your alert of {product.threshold}
        </span>
      )
    case 'learning':
      return (
        <span className={cn(base, 'text-fg-3', className)}>
          <CircleDashed size={16} aria-hidden /> Learning sales pattern
        </span>
      )
    default:
      return <span className={cn(base, 'text-fg-2', className)}>{formatDaysLeft(rec.daysLeft).replace(/^about/, 'About')}</span>
  }
}
