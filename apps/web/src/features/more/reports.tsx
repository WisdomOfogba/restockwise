'use client'

import { useMemo } from 'react'
import { WeekChart } from '@/components/inventory/week-chart'
import { formatNaira, formatQty, formatWeekday } from '@/lib/format'
import { SAMPLE_PREVIOUS_DAYS } from '@/prototype/sample-data'
import { productLabel, useProducts, useTodaySales } from '@/prototype/selectors'
import { SubPage } from './sub-page'

export function Reports() {
  const products = useProducts()
  const today = useTodaySales()

  const top = useMemo(() => {
    const m = new Map<string, { qty: number; revenue: number }>()
    for (const s of today.sales)
      for (const l of s.lines) {
        const e = m.get(l.productId) ?? { qty: 0, revenue: 0 }
        e.qty += l.qty
        e.revenue += l.qty * l.unitPrice
        m.set(l.productId, e)
      }
    return [...m.entries()].sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 5)
  }, [today.sales])

  const stockValue = products.reduce((n, p) => n + Math.max(0, p.stock) * p.cost, 0)
  const week = [
    ...SAMPLE_PREVIOUS_DAYS.map((total, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (SAMPLE_PREVIOUS_DAYS.length - i))
      return { label: formatWeekday(d.getTime()), total }
    }),
    { label: 'Today', total: today.total, today: true },
  ]
  const weekTotal = week.reduce((n, d) => n + d.total, 0)
  const pay = today.sales.reduce(
    (acc, s) => ({ ...acc, [s.payment]: (acc[s.payment] ?? 0) + s.total }),
    {} as Record<string, number>,
  )

  return (
    <SubPage title="Reports" subtitle="Simple summaries from sample data" wide>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <section className="rounded-lg border border-line bg-surface px-4 py-4 md:col-span-2" aria-labelledby="r-week">
          <h2 id="r-week" className="text-label-sm font-medium text-fg-2">Last 7 days</h2>
          <p className="tabular text-title-lg font-semibold text-fg">{formatNaira(weekTotal)}</p>
          <div className="mt-3">
            <WeekChart days={week} />
          </div>
        </section>
        <section className="rounded-lg border border-line bg-surface px-4 py-4" aria-labelledby="r-top">
          <h2 id="r-top" className="text-title-sm font-semibold text-fg">Top products today</h2>
          <ol className="mt-2 divide-y divide-line-subtle">
            {top.map(([id, v], i) => {
              const p = products.find((x) => x.id === id)!
              return (
                <li key={id} className="flex items-center gap-3 py-2.5 text-body-md">
                  <span className="tabular w-4 text-fg-3">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg">{productLabel(p)}</span>
                    <span className="tabular block text-caption text-fg-3">{formatQty(v.qty, p.base)}</span>
                  </span>
                  <span className="tabular font-medium text-fg">{formatNaira(v.revenue)}</span>
                </li>
              )
            })}
          </ol>
        </section>
        <section className="rounded-lg border border-line bg-surface px-4 py-4" aria-labelledby="r-pay">
          <h2 id="r-pay" className="text-title-sm font-semibold text-fg">Today by payment</h2>
          <dl className="mt-2 divide-y divide-line-subtle text-body-md">
            {(['cash', 'transfer', 'pos'] as const).map((k) => (
              <div key={k} className="flex justify-between py-2.5">
                <dt className="text-fg-2">{k === 'pos' ? 'POS' : k[0]!.toUpperCase() + k.slice(1)}</dt>
                <dd className="tabular text-fg">{formatNaira(pay[k] ?? 0)}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-5 text-title-sm font-semibold text-fg">Stock value</h2>
          <p className="tabular mt-1 text-title-md font-semibold text-fg">{formatNaira(stockValue)}</p>
          <p className="text-caption text-fg-3">At sample cost prices</p>
        </section>
      </div>
    </SubPage>
  )
}
