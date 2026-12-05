'use client'

import Link from 'next/link'
import { ChevronRight, CircleAlert, ClipboardList, PackagePlus, ShoppingCart } from 'lucide-react'
import { useMemo } from 'react'
import { WeekChart } from '@/components/inventory/week-chart'
import { Panel, SampleDataNote, SectionHeader } from '@/components/ui/section'
import { InstallSuggestion } from '@/features/more/install-app'
import { formatDay, formatDaysLeft, formatNaira, formatQty, formatWeekday, relativeTime } from '@/lib/format'
import { roundAds } from '@/prototype/restock'
import { SAMPLE_PREVIOUS_DAYS } from '@/prototype/sample-data'
import { productLabel, useOpenDiscrepancies, useRecommendations, useRestockNeeds, useTodaySales } from '@/prototype/selectors'
import { syncSummary, usePrototype } from '@/prototype/store'

function greeting(now: Date) {
  const h = now.getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export function HomeScreen() {
  const now = new Date()
  const shop = usePrototype((s) => s.shop)
  const products = usePrototype((s) => s.products)
  const restockList = usePrototype((s) => s.restockList)
  const ops = usePrototype((s) => s.ops)
  const network = usePrototype((s) => s.network)
  const lastSyncedAt = usePrototype((s) => s.lastSyncedAt)
  const today = useTodaySales()
  const needs = useRestockNeeds()
  const recs = useRecommendations()
  const sync = syncSummary(ops, network)

  const discrepancies = useOpenDiscrepancies()
  const countNeeded = new Set(discrepancies.map((d) => d.productId)).size
  const health = useMemo(() => {
    let out = 0
    let low = 0
    let ok = 0
    let learning = 0
    for (const r of recs.values()) {
      if (r.health === 'count-required') continue
      if (r.health === 'out') out++
      else if (r.health === 'low' || r.health === 'learning-low') low++
      else if (r.health === 'learning') learning++
      else ok++
    }
    return { out, low, ok, learning }
  }, [recs])

  const week = useMemo(() => {
    const days = SAMPLE_PREVIOUS_DAYS.map((total, i) => {
      const d = new Date(now)
      d.setDate(d.getDate() - (SAMPLE_PREVIOUS_DAYS.length - i))
      return { label: formatWeekday(d.getTime()), total }
    })
    return [...days, { label: 'Today', total: today.total, today: true }]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today.total])

  const pendingList = restockList.filter((i) => !i.bought).length
  const urgent = needs.filter((n) => n.rec.health === 'count-required' || n.rec.health === 'out')
  const soon = needs.filter((n) => n.rec.health !== 'count-required' && n.rec.health !== 'out')

  return (
    <div className="mx-auto max-w-xl px-4 pt-4 pb-6 md:max-w-3xl lg:max-w-6xl lg:px-8 lg:pt-8">
      <p className="text-body-md text-fg-2">
        {greeting(now)}, {shop.owner.split(' ')[0]} · {formatDay(now.getTime())}
      </p>

      <div className="mt-3 empty:hidden lg:max-w-xl">
        <InstallSuggestion />
      </div>

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        {/* Primary column */}
        <div className="space-y-6">
          <section aria-labelledby="today-sales">
            <h2 id="today-sales" className="text-label-sm font-medium text-fg-2">
              Today’s sales
            </h2>
            <p className="tabular mt-1 text-display font-semibold text-fg">{formatNaira(today.total)}</p>
            <p className="mt-1 text-body-sm text-fg-2">
              <span className="tabular">{today.count}</span> sales · <span className="tabular">{today.items}</span> items so far today
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
              <Link
                href="/sell"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-petrol-600 px-4 text-label-md font-semibold text-white hover:bg-petrol-700"
              >
                <ShoppingCart size={20} aria-hidden /> Sell
              </Link>
              <Link
                href="/stock?receive=1"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-label-md font-semibold text-fg hover:bg-ink-50"
              >
                <PackagePlus size={20} aria-hidden /> Receive stock
              </Link>
            </div>
          </section>

          {countNeeded > 0 && (
            <Link
              href="/stock?filter=attention"
              className="flex items-start gap-3 rounded-md border border-critical-line bg-critical-bg px-4 py-3 hover:border-critical"
            >
              <CircleAlert size={20} className="mt-0.5 shrink-0 text-critical" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-label-md font-semibold text-critical">
                  {countNeeded} {countNeeded === 1 ? 'product needs' : 'products need'} a stock count
                </span>
                <span className="block text-body-sm text-fg">
                  A sale took stock below zero. Count and enter the real number to fix it.
                </span>
              </span>
              <ChevronRight size={20} className="mt-0.5 shrink-0 text-fg-3" aria-hidden />
            </Link>
          )}

          {/* Inventory health strip */}
          <section aria-labelledby="health-title">
            <SectionHeader
              id="health-title"
              title="Stock health"
              action={
                <Link href="/stock" className="inline-flex h-10 items-center gap-0.5 text-label-sm font-semibold text-link">
                  All stock <ChevronRight size={18} aria-hidden />
                </Link>
              }
            />
            <ul className="mt-2 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {[
                { label: 'Out of stock', value: health.out, href: '/stock?filter=out', tone: health.out ? 'text-critical' : 'text-fg' },
                { label: 'Running low', value: health.low, href: '/stock?filter=low', tone: health.low ? 'text-warning' : 'text-fg' },
                { label: 'In stock', value: health.ok + health.learning, href: '/stock', tone: 'text-fg' },
              ].map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="block px-3 py-3 hover:bg-ink-50">
                    <span className={`tabular block text-title-lg font-semibold ${c.tone}`}>{c.value}</span>
                    <span className="block text-caption text-fg-2">{c.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Restock soon */}
          <section aria-labelledby="restock-soon">
            <SectionHeader
              id="restock-soon"
              title="Restock soon"
              action={
                <Link href="/restock" className="inline-flex h-10 items-center gap-0.5 text-label-sm font-semibold text-link">
                  All suggestions <ChevronRight size={18} aria-hidden />
                </Link>
              }
            />
            {needs.length === 0 ? (
              <p className="mt-2 text-body-md text-fg-2">Nothing needs restocking right now.</p>
            ) : (
              <Panel as="div" className="mt-2 divide-y divide-line-subtle">
                {[...urgent, ...soon].slice(0, 4).map(({ product: p, rec }) => {
                  const out = rec.health === 'out' || rec.health === 'count-required'
                  return (
                    <Link
                      key={p.id}
                      href={rec.health === 'count-required' ? `/stock?p=${p.id}` : `/restock?focus=${p.id}`}
                      className="relative flex items-center gap-3 py-3 pr-3 pl-4 hover:bg-ink-50"
                    >
                      <span
                        aria-hidden
                        className={`absolute inset-y-3 left-0 w-[3px] rounded-r-full ${out ? 'bg-critical' : 'bg-warning'}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-label-md font-semibold text-fg">{productLabel(p)}</p>
                        <p className={`text-body-sm ${out ? 'font-medium text-critical' : 'text-warning'}`}>
                          {rec.health === 'count-required'
                            ? `Stock count required · balance ${formatQty(p.stock, p.base)}`
                            : out
                              ? rec.hasEstimate
                                ? `Out of stock · sells about ${roundAds(rec.ads)} a day`
                                : 'Out of stock · still learning'
                              : rec.health === 'learning-low'
                                ? `${formatQty(p.stock, p.base)} left · below your alert`
                                : `${formatQty(p.stock, p.base)} left · ${formatDaysLeft(rec.daysLeft)}`}
                        </p>
                      </div>
                      <span className="tabular shrink-0 text-right text-body-sm text-fg-2">
                        {rec.health === 'count-required'
                          ? 'Count first'
                          : rec.suggestedBase > 0
                            ? `Buy about ${formatQty(rec.suggestedBase, p.base)}`
                            : 'No estimate yet'}
                      </span>
                      <ChevronRight size={20} className="shrink-0 text-fg-3" aria-hidden />
                    </Link>
                  )
                })}
              </Panel>
            )}
          </section>
        </div>

        {/* Secondary column */}
        <div className="mt-6 space-y-6 lg:mt-0">
          <Link
            href="/restock?tab=list"
            className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 hover:bg-ink-50"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-selected text-petrol-700">
              <ClipboardList size={22} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-label-md font-semibold text-fg">Restock list</span>
              <span className="block text-body-sm text-fg-2">
                {pendingList === 0
                  ? 'Empty — add items from suggestions'
                  : `${pendingList} ${pendingList === 1 ? 'item' : 'items'} to buy`}
              </span>
            </span>
            <ChevronRight size={20} className="text-fg-3" aria-hidden />
          </Link>

          <section aria-labelledby="week-title">
            <SectionHeader
              id="week-title"
              title="This week"
              action={
                <Link href="/more/reports" className="inline-flex h-10 items-center gap-0.5 text-label-sm font-semibold text-link">
                  Reports <ChevronRight size={18} aria-hidden />
                </Link>
              }
            />
            <Panel as="div" className="mt-2 px-4 pt-3 pb-3">
              <WeekChart days={week} />
            </Panel>
          </section>

          <section aria-labelledby="sync-title">
            <SectionHeader id="sync-title" title="Sync" />
            <Link
              href="/more/sync"
              className="mt-2 flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 hover:bg-ink-50"
            >
              <span className="min-w-0 flex-1 text-body-md">
                {sync.state === 'failed' ? (
                  <span className="font-medium text-critical">
                    {sync.failedCount} {sync.failedCount === 1 ? 'change' : 'changes'} not synced. Still saved on this device. Tap to retry.
                  </span>
                ) : sync.pendingCount > 0 ? (
                  <span className="text-fg">
                    {sync.pendingCount} {sync.pendingCount === 1 ? 'change' : 'changes'} waiting to sync.{' '}
                    <span className="text-fg-2">
                      Saved on this device{network === 'offline' ? '; will sync when you are back online.' : '.'}
                    </span>
                  </span>
                ) : (
                  <span className="text-fg">
                    Synced.{' '}
                    <span className="text-fg-2">The server confirmed your changes {relativeTime(lastSyncedAt)}.</span>
                  </span>
                )}
              </span>
              <ChevronRight size={20} className="text-fg-3" aria-hidden />
            </Link>
          </section>

          <SampleDataNote />
          <p className="sr-only">{products.length} products in sample shop.</p>
        </div>
      </div>
    </div>
  )
}
