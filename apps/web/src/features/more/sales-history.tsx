'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { formatNaira, formatQty, formatTime } from '@/lib/format'
import type { Sale } from '@/prototype/sample-data'
import { productLabel, useProducts, useTodaySales } from '@/prototype/selectors'
import { usePrototype } from '@/prototype/store'
import { SubPage } from './sub-page'

const PAY = { cash: 'Cash', transfer: 'Transfer', pos: 'POS' } as const

export function SalesHistory() {
  const sales = usePrototype((s) => s.sales)
  const voidSale = usePrototype((s) => s.voidSale)
  const products = useProducts()
  const today = useTodaySales()
  const toast = useToast((s) => s.show)
  const [open, setOpen] = useState<Sale | null>(null)
  const name = (id: string) => {
    const p = products.find((x) => x.id === id)
    return p ? productLabel(p) : 'Product'
  }

  return (
    <SubPage title="Sales history" subtitle={`Today · ${today.count} sales · ${formatNaira(today.total)}`}>
      <ul className="divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
        {sales.slice(0, 60).map((s) => {
          const items = s.lines.reduce((n, l) => n + l.qty, 0)
          return (
            <li key={s.id}>
              <button type="button" onClick={() => setOpen(s)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-ink-50">
                <span className="tabular w-12 shrink-0 text-body-sm text-fg-2">{formatTime(s.at)}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate text-body-md', s.voided ? 'text-fg-3 line-through' : 'text-fg')}>
                    {s.lines.map((l) => name(l.productId)).join(', ')}
                  </span>
                  <span className="block text-caption text-fg-3">
                    {items} {items === 1 ? 'item' : 'items'} · {PAY[s.payment]}
                    {s.voided ? ' · Reversed' : ''}
                  </span>
                </span>
                <span className={cn('tabular shrink-0 text-label-md font-semibold', s.voided ? 'text-fg-3 line-through' : 'text-fg')}>
                  {formatNaira(s.total)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-caption text-fg-3">Sample sales for today are generated for the prototype.</p>

      <Sheet
        open={!!open}
        onClose={() => setOpen(null)}
        title={open ? `Sale at ${formatTime(open.at)}` : ''}
        description={open ? `${PAY[open.payment]}${open.voided ? ' · Reversed' : ''}` : undefined}
        footer={
          open && !open.voided ? (
            <Button
              variant="destructive-secondary"
              block
              size="lg"
              onClick={() => {
                voidSale(open.id)
                setOpen(null)
                toast({ message: 'Sale reversed', detail: 'Items returned to stock.' })
              }}
            >
              Reverse this sale
            </Button>
          ) : undefined
        }
      >
        {open && (
          <dl className="divide-y divide-line-subtle border-y border-line-subtle text-body-md">
            {open.lines.map((l) => {
              const p = products.find((x) => x.id === l.productId)
              return (
                <div key={l.productId} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-fg">
                    {name(l.productId)}
                    <span className="tabular block text-caption text-fg-3">
                      {p ? formatQty(l.qty, p.base) : l.qty} × {formatNaira(l.unitPrice)}
                    </span>
                  </dt>
                  <dd className="tabular text-right text-fg">{formatNaira(l.qty * l.unitPrice)}</dd>
                </div>
              )
            })}
            <div className="flex justify-between gap-4 py-2.5 font-semibold">
              <dt>Total</dt>
              <dd className="tabular">{formatNaira(open.total)}</dd>
            </div>
          </dl>
        )}
      </Sheet>
    </SubPage>
  )
}
