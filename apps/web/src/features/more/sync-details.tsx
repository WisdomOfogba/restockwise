'use client'

import { CloudAlert, CloudCheck, CloudOff, CloudUpload, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { formatTime, relativeTime } from '@/lib/format'
import { syncSummary, usePrototype, type Operation } from '@/prototype/store'

const STATUS: Record<Operation['status'], { label: string; tone: string }> = {
  pending: { label: 'Waiting to sync', tone: 'text-fg-2' },
  syncing: { label: 'Syncing', tone: 'text-fg-2' },
  synced: { label: 'Synced', tone: 'text-success' },
  failed: { label: 'Not synced', tone: 'text-critical' },
}

export function SyncDetails() {
  const ops = usePrototype((s) => s.ops)
  const network = usePrototype((s) => s.network)
  const lastSyncedAt = usePrototype((s) => s.lastSyncedAt)
  const retryFailed = usePrototype((s) => s.retryFailed)
  const sum = syncSummary(ops, network)

  const head = {
    synced: { Icon: CloudCheck, title: 'Synced', body: `The server confirmed every change. Last confirmation ${relativeTime(lastSyncedAt)}.`, tone: 'text-success', bg: 'bg-success-bg' },
    offline: { Icon: CloudOff, title: 'You are offline', body: 'Selling, stock and your restock list keep working. Nothing is waiting to sync.', tone: 'text-fg-2', bg: 'bg-sunken' },
    pending: {
      Icon: network === 'offline' ? CloudOff : CloudUpload,
      title: `${sum.pendingCount} ${sum.pendingCount === 1 ? 'change' : 'changes'} waiting to sync`,
      body:
        network === 'offline'
          ? 'Saved on this device. You are offline, so they will sync when you reconnect.'
          : 'Saved on this device. Sending to the server now.',
      tone: 'text-fg-2',
      bg: 'bg-sunken',
    },
    syncing: { Icon: RefreshCw, title: 'Syncing', body: `Saved on this device. Sending ${sum.pendingCount} ${sum.pendingCount === 1 ? 'change' : 'changes'} and waiting for the server to confirm.`, tone: 'text-fg-2', bg: 'bg-sunken' },
    failed: {
      Icon: CloudAlert,
      title: `${sum.failedCount} ${sum.failedCount === 1 ? 'change' : 'changes'} could not sync`,
      body: 'They are still saved on this device and nothing is lost. Try again, or turn off “Simulate sync failure” below.',
      tone: 'text-critical',
      bg: 'bg-critical-bg',
    },
  }[sum.state]

  const visible = ops.slice(0, 30)

  return (
    <div>
      <div className={cn('flex gap-3 rounded-lg px-4 py-4', head.bg)} role="status">
        <head.Icon size={24} className={cn('shrink-0', head.tone, sum.state === 'syncing' && 'rw-spin')} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className={cn('text-label-md font-semibold', sum.state === 'failed' ? 'text-critical' : 'text-fg')}>{head.title}</p>
          <p className="mt-0.5 text-body-sm text-fg-2">{head.body}</p>
          {sum.state === 'failed' && (
            <Button className="mt-3" size="md" icon={<RefreshCw size={18} aria-hidden />} onClick={retryFailed}>
              Try again
            </Button>
          )}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-y-1 text-body-md">
        <dt className="text-fg-2">Connection</dt>
        <dd className="text-right text-fg">{network === 'online' ? 'Online (simulated)' : 'Offline (simulated)'}</dd>
        <dt className="text-fg-2">Waiting to sync</dt>
        <dd className="tabular text-right text-fg">{sum.pendingCount}</dd>
        <dt className="text-fg-2">Failed</dt>
        <dd className={cn('tabular text-right', sum.failedCount ? 'font-semibold text-critical' : 'text-fg')}>{sum.failedCount}</dd>
        <dt className="text-fg-2">Last server confirmation</dt>
        <dd className="text-right text-fg">{relativeTime(lastSyncedAt)}</dd>
      </dl>

      <h3 className="mt-6 text-title-sm font-semibold text-fg">Changes saved on this device</h3>
      {visible.length === 0 ? (
        <p className="mt-1 text-body-sm text-fg-2">No changes yet in this session. Record a sale to see it here.</p>
      ) : (
        <ul className="mt-1 divide-y divide-line-subtle">
          {visible.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block truncate text-body-md text-fg">{o.label}</span>
                <span className="tabular block text-caption text-fg-3">
                  {formatTime(o.at)}
                  {o.attempts > 1 ? ` · ${o.attempts} attempts` : ''}
                </span>
              </span>
              <span className={cn('shrink-0 text-body-sm font-medium', STATUS[o.status].tone)}>{STATUS[o.status].label}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 rounded-md border border-line px-3 py-2 text-caption text-fg-2">
        Prototype simulation. Changes are saved in this browser only. “Synced” means a simulated server acknowledgement (a timer); nothing is sent anywhere. In production, “Synced” appears only after the server confirms.
      </p>
    </div>
  )
}
