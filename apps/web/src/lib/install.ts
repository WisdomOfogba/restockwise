'use client'

/**
 * PWA installation state. Installation only: it does not add offline support.
 *
 * Chromium fires `beforeinstallprompt` when the page is installable. An inline script in the
 * root layout (INSTALL_CAPTURE_SCRIPT) captures it before React hydrates, so it is never missed.
 * The app shows "Install app" only while a captured event exists, and calls `prompt()` only
 * after the user taps it. Safari and Firefox never fire the event; they get instructions instead.
 */
import { useEffect } from 'react'
import { create } from 'zustand'

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform?: string }>
}

declare global {
  interface Window {
    __rwInstallPrompt?: BeforeInstallPromptEvent | null
    __rwInstalled?: boolean
  }
}

export type InstallStatus =
  /** Not yet determined (before the first client render). */
  | 'unknown'
  /** The browser confirmed it can show its install prompt. */
  | 'available'
  /** The browser prompt is open. */
  | 'prompting'
  /** The user dismissed the browser prompt. */
  | 'dismissed'
  /** `appinstalled` fired in this session. */
  | 'installed'
  /** Running as the installed app (standalone display mode). */
  | 'standalone'
  /** iPhone/iPad: install through Share → Add to Home Screen. */
  | 'ios'
  /** No install prompt from this browser (unsupported, already installed, or not offered yet). */
  | 'unavailable'

interface InstallState {
  status: InstallStatus
  promptDismissedOnHome: boolean
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
  dismissHomeCard: () => void
}

const HOME_CARD_KEY = 'restockwise-install-card-dismissed'

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function isIOS() {
  const ua = navigator.userAgent
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

function resolveStatus(): InstallStatus {
  if (isStandalone()) return 'standalone'
  if (window.__rwInstalled) return 'installed'
  if (window.__rwInstallPrompt) return 'available'
  if (isIOS()) return 'ios'
  return 'unavailable'
}

export const useInstall = create<InstallState>((set, get) => ({
  status: 'unknown',
  promptDismissedOnHome: false,
  install: async () => {
    const event = window.__rwInstallPrompt
    if (!event) {
      set({ status: resolveStatus() })
      return 'unavailable'
    }
    set({ status: 'prompting' })
    // A captured event can be prompted once.
    window.__rwInstallPrompt = null
    await event.prompt()
    const { outcome } = await event.userChoice
    // `appinstalled` normally follows an accepted prompt and sets the final state.
    if (get().status === 'prompting') set({ status: outcome === 'accepted' ? 'installed' : 'dismissed' })
    return outcome
  },
  dismissHomeCard: () => {
    try {
      localStorage.setItem(HOME_CARD_KEY, '1')
    } catch {}
    set({ promptDismissedOnHome: true })
  },
}))

/** Mount once (in the app shell) to keep the store in sync with browser events. */
export function useInstallListener() {
  useEffect(() => {
    let dismissed = false
    try {
      dismissed = localStorage.getItem(HOME_CARD_KEY) === '1'
    } catch {}
    useInstall.setState({ status: resolveStatus(), promptDismissedOnHome: dismissed })
    const onAvailable = () => useInstall.setState({ status: isStandalone() ? 'standalone' : 'available' })
    const onInstalled = () => useInstall.setState({ status: 'installed' })
    const mql = window.matchMedia('(display-mode: standalone)')
    const onMode = () => useInstall.setState({ status: resolveStatus() })
    window.addEventListener('rw-install-available', onAvailable)
    window.addEventListener('rw-installed', onInstalled)
    mql.addEventListener('change', onMode)
    return () => {
      window.removeEventListener('rw-install-available', onAvailable)
      window.removeEventListener('rw-installed', onInstalled)
      mql.removeEventListener('change', onMode)
    }
  }, [])
}
