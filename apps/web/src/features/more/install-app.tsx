'use client'

import { CircleCheckBig, Download, Info, Share, SquarePlus, X } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { useInstall } from '@/lib/install'

const OFFLINE_NOTE =
  'Installing adds RestockWise to your home screen. It does not make this prototype work offline: it still loads from the internet.'

/**
 * Install section for More. Shows a real "Install app" button only when the browser has offered
 * its install prompt; otherwise accurate instructions or the installed state. Never a dead button.
 */
export function InstallAppSection() {
  const status = useInstall((s) => s.status)
  const install = useInstall((s) => s.install)
  const toast = useToast((s) => s.show)

  if (status === 'unknown') return null

  const onInstall = async () => {
    const outcome = await install()
    if (outcome === 'accepted') toast({ message: 'RestockWise installed', detail: 'Open it from your home screen or app list.' })
    if (outcome === 'dismissed') toast({ tone: 'info', message: 'Install cancelled', detail: 'You can install later from More.' })
  }

  return (
    <section aria-labelledby="install-title">
      <h2 id="install-title" className="text-label-sm font-semibold text-fg-2">
        Install app
      </h2>
      <div className="mt-2 rounded-lg border border-line bg-surface px-4 py-3" data-install-status={status}>
        {status === 'available' || status === 'prompting' ? (
          <div className="flex items-center gap-3">
            <Download size={22} className="shrink-0 text-fg-2" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-label-md font-medium text-fg">Add RestockWise to your home screen</p>
              <p className="text-body-sm text-fg-2">Opens like an app, without the browser bar.</p>
            </div>
            <Button size="md" onClick={onInstall} disabled={status === 'prompting'}>
              Install app
            </Button>
          </div>
        ) : status === 'standalone' ? (
          <p className="flex items-center gap-2 text-body-md text-fg">
            <CircleCheckBig size={20} className="text-success" aria-hidden /> You are using the installed app.
          </p>
        ) : status === 'installed' ? (
          <p className="flex items-start gap-2 text-body-md text-fg">
            <CircleCheckBig size={20} className="mt-0.5 shrink-0 text-success" aria-hidden />
            RestockWise is installed. Open it from your home screen or app list.
          </p>
        ) : status === 'ios' ? (
          <div className="text-body-md text-fg">
            <p className="font-medium">Install on iPhone or iPad</p>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-body-sm text-fg-2">
              <li>
                Open this page in <span className="font-medium text-fg">Safari</span>.
              </li>
              <li>
                Tap <Share size={16} className="inline align-text-bottom" aria-label="Share" /> <span className="font-medium text-fg">Share</span>.
              </li>
              <li>
                Choose <SquarePlus size={16} className="inline align-text-bottom" aria-hidden />{' '}
                <span className="font-medium text-fg">Add to Home Screen</span>, then <span className="font-medium text-fg">Add</span>.
              </li>
            </ol>
          </div>
        ) : (
          <div className="flex gap-2 text-body-sm text-fg-2">
            <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
            <p>
              {status === 'dismissed' ? 'Install was cancelled. ' : 'This browser has not offered to install RestockWise. '}
              In Chrome on Android, open the browser menu (the three dots) and choose <span className="font-medium text-fg">Install app</span> or{' '}
              <span className="font-medium text-fg">Add to Home screen</span>. If neither appears, RestockWise may already be
              installed, or this browser does not support installing web apps.
            </p>
          </div>
        )}
        <p className="mt-2 text-caption text-fg-3">{OFFLINE_NOTE}</p>
      </div>
    </section>
  )
}

/** One-time, dismissible suggestion on Home. Only when the browser has offered installation. */
export function InstallSuggestion() {
  const status = useInstall((s) => s.status)
  const dismissed = useInstall((s) => s.promptDismissedOnHome)
  const install = useInstall((s) => s.install)
  const dismiss = useInstall((s) => s.dismissHomeCard)
  const toast = useToast((s) => s.show)
  if (status !== 'available' || dismissed) return null
  return (
    <div className="flex items-center gap-3 rounded-md border border-line bg-surface py-2 pr-1 pl-4" role="region" aria-label="Install RestockWise">
      <Download size={20} className="shrink-0 text-petrol-600" aria-hidden />
      <p className="min-w-0 flex-1 text-body-sm text-fg">Add RestockWise to your home screen.</p>
      <Button
        size="sm"
        variant="secondary"
        onClick={async () => {
          const outcome = await install()
          if (outcome === 'accepted') toast({ message: 'RestockWise installed', detail: 'Open it from your home screen or app list.' })
          else dismiss()
        }}
      >
        Install
      </Button>
      <IconButton size="md" label="Not now" onClick={dismiss}>
        <X size={18} aria-hidden />
      </IconButton>
    </div>
  )
}
