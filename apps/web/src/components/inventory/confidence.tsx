import { SignalHigh, SignalLow, SignalMedium } from 'lucide-react'
import type { Confidence } from '@/prototype/restock'
import { cn } from '@/lib/cn'

const COPY: Record<Confidence, { label: string; Icon: typeof SignalHigh }> = {
  high: { label: 'High confidence', Icon: SignalHigh },
  medium: { label: 'Medium confidence', Icon: SignalMedium },
  low: { label: 'Low confidence', Icon: SignalLow },
}

/** Confidence is shown as words plus a signal glyph, never a percentage — DESIGN_SYSTEM §8. */
export function ConfidenceLine({
  confidence,
  historyDays,
  className,
}: {
  confidence: Confidence | null
  historyDays: number
  className?: string
}) {
  if (!confidence) {
    return (
      <p className={cn('inline-flex items-center gap-1 text-caption text-fg-3', className)}>
        <SignalLow size={16} aria-hidden />
        Not enough sales yet · {historyDays} {historyDays === 1 ? 'day' : 'days'} recorded
      </p>
    )
  }
  const { label, Icon } = COPY[confidence]
  return (
    <p className={cn('inline-flex items-center gap-1 text-caption text-fg-2', className)}>
      <Icon size={16} aria-hidden />
      {label} · based on {historyDays} days of sales
    </p>
  )
}
