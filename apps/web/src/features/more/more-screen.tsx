'use client'

import Link from 'next/link'
import { ChartColumn, ChevronRight, CloudCheck, Lock, MapPin, Phone, Receipt, Settings, Store, Truck, type LucideIcon } from 'lucide-react'
import { SyncIndicator } from '@/components/shell/sync-indicator'
import { SampleDataNote } from '@/components/ui/section'
import { useTodaySales } from '@/prototype/selectors'
import { usePrototype } from '@/prototype/store'
import { InstallAppSection } from './install-app'
import { SimulationControls } from './simulation-controls'
import { SyncDetails } from './sync-details'
import { formatNaira } from '@/lib/format'

function Row({ href, Icon, label, detail, className }: { href: string; Icon: LucideIcon; label: string; detail?: string; className?: string }) {
  return (
    <li className={className}>
      <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-ink-50">
        <Icon size={22} className="shrink-0 text-fg-2" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-label-md font-medium text-fg">{label}</span>
          {detail && <span className="block truncate text-body-sm text-fg-2">{detail}</span>}
        </span>
        <ChevronRight size={20} className="shrink-0 text-fg-3" aria-hidden />
      </Link>
    </li>
  )
}

export function MoreScreen() {
  const shop = usePrototype((s) => s.shop)
  const today = useTodaySales()

  return (
    <div className="mx-auto max-w-xl px-4 pt-4 pb-6 md:max-w-2xl lg:max-w-6xl lg:px-8 lg:pt-8">
      <h1 className="text-title-lg font-semibold text-fg">More</h1>
      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start lg:gap-8">
        <div className="space-y-6">
          {/* Shop profile */}
          <section aria-label="Shop profile" className="rounded-lg border border-line bg-surface px-4 py-4">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-selected text-petrol-700">
                <Store size={24} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-title-sm font-semibold text-fg">{shop.name}</p>
                <p className="text-body-sm text-fg-2">
                  {shop.owner} · Owner · {shop.type}
                </p>
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-body-sm text-fg-2">
              <li className="flex items-center gap-2">
                <MapPin size={16} aria-hidden /> {shop.area}
              </li>
              <li className="tabular flex items-center gap-2">
                <Phone size={16} aria-hidden /> {shop.phone}
              </li>
            </ul>
          </section>

          <section aria-labelledby="records-title">
            <h2 id="records-title" className="text-label-sm font-semibold text-fg-2">
              Records
            </h2>
            <ul className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
              <Row href="/more/sales" Icon={Receipt} label="Sales history" detail={`Today: ${today.count} sales · ${formatNaira(today.total)}`} />
              <Row href="/more/reports" Icon={ChartColumn} label="Reports" detail="Sales, top products and stock value" />
            </ul>
          </section>

          <section aria-labelledby="app-title">
            <h2 id="app-title" className="text-label-sm font-semibold text-fg-2">
              App
            </h2>
            <ul className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
              <li className="lg:hidden">
                <Link href="/more/sync" className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-ink-50">
                  <CloudCheck size={22} className="shrink-0 text-fg-2" aria-hidden />
                  <span className="min-w-0 flex-1 text-label-md font-medium text-fg">Sync details</span>
                  <span className="pointer-events-none">
                    <SyncStatusText />
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-fg-3" aria-hidden />
                </Link>
              </li>
              <Row href="/more/settings" Icon={Settings} label="Settings" detail="Restock settings, shop, units" />
              <li className="flex min-h-14 items-center gap-3 px-4 py-2">
                <Truck size={22} className="shrink-0 text-fg-3" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-label-md font-medium text-fg-2">Suppliers</span>
                  <span className="block text-body-sm text-fg-3">Later. Your restock list works without them.</span>
                </span>
                <Lock size={18} className="text-fg-3" aria-hidden />
              </li>
            </ul>
          </section>

          <InstallAppSection />

          <SimulationControls />
          <SampleDataNote />
        </div>

        {/* Desktop: sync details inline */}
        <section aria-labelledby="sync-inline" className="hidden rounded-lg border border-line bg-surface px-6 py-5 lg:block">
          <div className="flex items-center justify-between">
            <h2 id="sync-inline" className="text-title-md font-semibold text-fg">
              Sync details
            </h2>
            <SyncIndicator />
          </div>
          <div className="mt-4">
            <SyncDetails />
          </div>
        </section>
      </div>
    </div>
  )
}

function SyncStatusText() {
  const ops = usePrototype((s) => s.ops)
  const failed = ops.filter((o) => o.status === 'failed').length
  const pending = ops.filter((o) => o.status === 'pending' || o.status === 'syncing').length
  if (failed) return <span className="text-body-sm font-medium text-critical">{failed} not synced</span>
  if (pending) return <span className="tabular text-body-sm text-fg-2">{pending} waiting</span>
  return <span className="text-body-sm text-fg-2">Synced</span>
}
