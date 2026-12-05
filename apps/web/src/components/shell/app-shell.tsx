'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FlaskConical } from 'lucide-react'
import { type ReactNode, useSyncExternalStore } from 'react'
import { Wordmark } from '@/components/brand/wordmark'
import { ToastHost } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { useInstallListener } from '@/lib/install'
import { usePrototype } from '@/prototype/store'
import { NAV_ITEMS, isActive } from './nav-items'
import { SyncEngine } from './sync-engine'
import { SyncIndicator } from './sync-indicator'

const subscribe = () => () => {}
/** The prototype reads localStorage, so it renders on the client only (avoids hydration mismatch). */
function useIsClient() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}

function PrototypeTag({ className }: { className?: string }) {
  return (
    <Link
      href="/more#prototype"
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-sm border border-line bg-surface px-1.5 text-micro font-medium text-fg-2 hover:bg-sunken',
        className,
      )}
      title="Prototype with sample data. Open simulation controls."
    >
      <FlaskConical size={14} aria-hidden />
      Prototype
    </Link>
  )
}

function BottomNav({ pathname }: { pathname: string }) {
  const basketCount = usePrototype((s) => s.basket.reduce((n, l) => n + l.qty, 0))
  return (
    <nav
      aria-label="Main"
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-xl items-stretch">
        {NAV_ITEMS.map(({ href, label, Icon, primary }) => {
          const active = isActive(pathname, href)
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full flex-col items-center justify-center gap-0.5 text-micro',
                  active ? 'font-semibold text-petrol-700' : 'font-medium text-fg-2',
                )}
              >
                {primary ? (
                  <span
                    className={cn(
                      'relative flex h-8 w-14 items-center justify-center rounded-full',
                      active ? 'bg-petrol-700 text-white' : 'bg-petrol-600 text-white',
                    )}
                  >
                    <Icon size={22} aria-hidden />
                    {basketCount > 0 && (
                      <span className="tabular absolute -top-1.5 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-surface bg-saffron-500 px-1 text-micro font-semibold text-ink-900">
                        {basketCount}
                        <span className="sr-only"> items in basket</span>
                      </span>
                    )}
                  </span>
                ) : (
                  <span className={cn('flex h-8 w-14 items-center justify-center rounded-full', active && 'bg-selected')}>
                    <Icon size={22} aria-hidden />
                  </span>
                )}
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function Sidebar({ pathname }: { pathname: string }) {
  const shop = usePrototype((s) => s.shop)
  const basketCount = usePrototype((s) => s.basket.reduce((n, l) => n + l.qty, 0))
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface lg:flex">
      <div className="px-5 pt-5 pb-4">
        <Wordmark />
        <p className="mt-3 truncate text-label-sm font-semibold text-fg">{shop.name}</p>
        <p className="truncate text-caption text-fg-3">{shop.area}</p>
      </div>
      <nav aria-label="Main" className="flex-1 px-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ href, label, Icon, primary }) => {
            const active = isActive(pathname, href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex h-11 items-center gap-3 rounded-md px-3 text-label-md',
                    active ? 'bg-selected font-semibold text-petrol-700' : 'font-medium text-fg-2 hover:bg-sunken hover:text-fg',
                  )}
                >
                  {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-petrol-600" aria-hidden />}
                  <Icon size={20} aria-hidden />
                  <span className="flex-1">{label}</span>
                  {primary && basketCount > 0 && (
                    <span className="tabular rounded-full bg-saffron-500 px-2 text-micro font-semibold leading-5 text-ink-900">
                      {basketCount}
                      <span className="sr-only"> items in basket</span>
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="space-y-2 border-t border-line-subtle px-3 py-3">
        <SyncIndicator className="w-full justify-start" />
        <PrototypeTag className="ml-2" />
      </div>
    </aside>
  )
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh bg-canvas" aria-busy="true" aria-label="Loading">
      <div className="h-14 border-b border-line bg-surface" />
      <div className="mx-auto max-w-xl space-y-3 p-4">
        <div className="rw-skeleton h-6 w-40 rounded-sm" />
        <div className="rw-skeleton h-10 w-56 rounded-sm" />
        <div className="rw-skeleton h-24 rounded-lg" />
        <div className="rw-skeleton h-40 rounded-lg" />
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const isClient = useIsClient()
  useInstallListener()
  const pathname = usePathname()
  const shopName = usePrototype((s) => s.shop.name)

  if (!isClient) return <ShellSkeleton />

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Skip to content
      </a>
      <SyncEngine />
      <Sidebar pathname={pathname} />

      {/* Phone / tablet top bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-surface lg:hidden">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 pr-2 pl-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-title-sm font-semibold text-fg">{shopName}</p>
          </div>
          <PrototypeTag className="max-[359px]:hidden" />
          <SyncIndicator compact />
        </div>
      </header>

      <main id="main" className="pb-[calc(88px+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-60">
        {children}
      </main>

      <BottomNav pathname={pathname} />
      <ToastHost />
    </div>
  )
}
