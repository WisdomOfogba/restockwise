'use client'

import { ENGINE_PARAMS } from '@/prototype/restock'
import { usePrototype } from '@/prototype/store'
import { SubPage } from './sub-page'

export function SettingsScreen() {
  const shop = usePrototype((s) => s.shop)
  const rows: { title: string; items: [string, string][] }[] = [
    {
      title: 'Restock suggestions',
      items: [
        ['Days to get stock from market', `${ENGINE_PARAMS.leadDays} day`],
        ['Days between restocks', `${ENGINE_PARAMS.reviewDays} days`],
        ['Spare stock to keep', `${ENGINE_PARAMS.safetyDays} days`],
        ['Sales needed before suggesting', `${ENGINE_PARAMS.minHistoryDays} days`],
      ],
    },
    {
      title: 'Shop',
      items: [
        ['Shop name', shop.name],
        ['Area', shop.area],
        ['Currency', 'Naira (₦)'],
      ],
    },
    {
      title: 'Account',
      items: [
        ['Signed in as', `${shop.owner} (Owner)`],
        ['Language', 'English'],
      ],
    },
  ]
  return (
    <SubPage title="Settings">
      <p className="rounded-md border border-line px-3 py-2 text-caption text-fg-2">
        Prototype: settings are shown for review and can’t be changed yet.
      </p>
      {rows.map((g) => (
        <section key={g.title} className="mt-5" aria-label={g.title}>
          <h2 className="text-label-sm font-semibold text-fg-2">{g.title}</h2>
          <dl className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
            {g.items.map(([k, v]) => (
              <div key={k} className="flex min-h-12 items-center justify-between gap-4 px-4 py-2.5 text-body-md">
                <dt className="text-fg">{k}</dt>
                <dd className="tabular text-right text-fg-2">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </SubPage>
  )
}
