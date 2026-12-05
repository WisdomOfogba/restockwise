'use client'

import Link from 'next/link'
import { CloudAlert, CloudCheck, CloudOff, CloudUpload, RefreshCw } from 'lucide-react'
import { syncSummary, usePrototype } from '@/prototype/store'
import { cn } from '@/lib/cn'

/**
 * Always-visible sync indicator — COMPONENT_GUIDELINES §17. Pending is neutral; failed is critical.
 * Wording: "Waiting to sync" for queued changes; "Synced" only after (simulated) server acknowledgement.
 */
export function SyncIndicator({ className, compact }: { className?: string; compact?: boolean }) {
  const ops = usePrototype((s) => s.ops)
  const network = usePrototype((s) => s.network)
  const sum = syncSummary(ops, network)

  const config = {
    synced: { Icon: CloudCheck, text: 'Synced', tone: 'text-fg-2' },
    offline: { Icon: CloudOff, text: 'Offline', tone: 'text-fg-2' },
    pending: {
      Icon: network === 'offline' ? CloudOff : CloudUpload,
      text: `${sum.pendingCount} waiting to sync`,
      tone: 'text-fg-2',
    },
    syncing: { Icon: RefreshCw, text: 'Syncing', tone: 'text-fg-2' },
    failed: { Icon: CloudAlert, text: `${sum.failedCount} not synced`, tone: 'text-critical' },
  }[sum.state]

  const label =
    sum.state === 'pending'
      ? `${sum.pendingCount} ${sum.pendingCount === 1 ? 'change' : 'changes'} saved on this device, waiting to sync${network === 'offline' ? '. You are offline' : ''}. Open sync details`
      : `Sync status: ${config.text}. Open sync details`

  return (
    <Link
      href="/more/sync"
      aria-label={label}
      className={cn(
        'inline-flex h-10 items-center gap-1.5 rounded-md px-2 text-label-sm font-medium hover:bg-sunken',
        config.tone,
        sum.state === 'failed' && 'bg-critical-bg hover:bg-critical-bg',
        className,
      )}
    >
      <config.Icon size={20} aria-hidden className={sum.state === 'syncing' ? 'rw-spin' : undefined} />
      <span className={cn('tabular whitespace-nowrap', compact && 'max-[359px]:sr-only')}>{config.text}</span>
    </Link>
  )
}
