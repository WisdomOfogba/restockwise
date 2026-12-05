'use client'

import { ArrowLeft, Check, CircleAlert, CircleDashed, ClipboardList, ClipboardCheck, PackagePlus, SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { ConfidenceLine } from '@/components/inventory/confidence'
import { StockStatus } from '@/components/inventory/stock-status'
import { Button, IconButton } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { formatDaysLeft, formatNaira, formatPackBreakdown, formatQty, formatTime, relativeTime } from '@/lib/format'
import { ENGINE_PARAMS, roundAds } from '@/prototype/restock'
import { CATEGORIES, type Product } from '@/prototype/sample-data'
import { packNote, productLabel, useOpenDiscrepancies, useRecommendations } from '@/prototype/selectors'
import { usePrototype, type Movement } from '@/prototype/store'
import { AddToListSheet } from '@/features/restock/add-to-list-sheet'
import { AdjustSheet, CountSheet, ReceiveSheet } from './stock-sheets'

const MOVEMENT_LABEL: Record<Movement['type'], string> = {
  sale: 'Sold',
  restock: 'Received',
  adjustment: 'Adjusted',
  void: 'Sale reversed',
}

export function ProductDetail({ product, onClose, variant }: { product: Product; onClose: () => void; variant: 'overlay' | 'pane' }) {
  const recs = useRecommendations()
  const rec = recs.get(product.id)!
  const movements = usePrototype((s) => s.movements)
  const restockList = usePrototype((s) => s.restockList)
  const addToRestockList = usePrototype((s) => s.addToRestockList)
  const toast = useToast((s) => s.show)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [receiveOpen, setReceiveOpen] = useState(false)
  const [countOpen, setCountOpen] = useState(false)
  const [manualAdd, setManualAdd] = useState(false)
  const openIssues = useOpenDiscrepancies().filter((d) => d.productId === product.id)

  const recent = movements.filter((m) => m.productId === product.id).slice(0, 6)
  const onList = restockList.some((i) => i.productId === product.id && !i.bought)
  const breakdown = formatPackBreakdown(product.stock, product.base, product.pack)
  const category = CATEGORIES.find((c) => c.id === product.category)?.label

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-2">
        <IconButton label={variant === 'overlay' ? 'Back to stock' : 'Close details'} onClick={onClose}>
          <ArrowLeft size={22} aria-hidden />
        </IconButton>
        <h2 className="min-w-0 flex-1 truncate text-title-sm font-semibold text-fg">{productLabel(product)}</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6 lg:px-6">
        <p className="text-caption text-fg-3">{category}</p>
        <p className="mt-2 text-label-sm font-medium text-fg-2">In stock</p>
        <p className={`tabular text-display font-semibold ${product.stock < 0 ? 'text-critical' : 'text-fg'}`}>{formatQty(product.stock, product.base)}</p>
        {breakdown && <p className="tabular text-body-sm text-fg-2">{breakdown}</p>}
        <StockStatus rec={rec} product={product} className="mt-2" />

        {openIssues.length > 0 && (
          <div className="mt-4 rounded-md border border-critical-line bg-critical-bg px-4 py-3" role="status">
            <p className="flex items-center gap-2 text-label-md font-semibold text-critical">
              <CircleAlert size={18} aria-hidden /> Stock count required
            </p>
            <p className="mt-1 text-body-sm text-fg">
              {openIssues[0]!.qtySold > 0
                ? `A sale at ${formatTime(openIssues[0]!.at)} sold ${formatQty(openIssues[0]!.qtySold, product.base)} when stock showed ${formatQty(openIssues[0]!.stockBefore, product.base)}.`
                : `A stock change at ${formatTime(openIssues[0]!.at)} took the balance below zero.`}{' '}
              The recorded balance is now {formatQty(product.stock, product.base)}, which can’t be right. Count this product to
              reconcile it. Restock suggestions are paused until you do.
            </p>
            <Button className="mt-3" size="md" icon={<ClipboardCheck size={18} aria-hidden />} onClick={() => setCountOpen(true)}>
              Count now
            </Button>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="secondary" icon={<SlidersHorizontal size={20} aria-hidden />} onClick={() => setAdjustOpen(true)}>
            Adjust
          </Button>
          <Button variant="secondary" icon={<PackagePlus size={20} aria-hidden />} onClick={() => setReceiveOpen(true)}>
            Receive
          </Button>
        </div>

        <dl className="mt-6 divide-y divide-line-subtle border-y border-line-subtle text-body-md">
          {[
            ['Selling price', `${formatNaira(product.price)} per ${product.base.singular}`],
            ['Sample cost price', `${formatNaira(product.cost)} per ${product.base.singular}`],
            ...(packNote(product) ? [['Pack size', packNote(product)!]] : []),
            ['Sells', rec.hasEstimate ? `about ${roundAds(rec.ads)} ${product.base.plural} a day` : 'Not enough sales data yet'],
            ['Lasts', product.stock <= 0 ? 'None left now' : rec.hasEstimate ? formatDaysLeft(rec.daysLeft) : 'Not estimated yet'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5">
              <dt className="text-fg-2">{k}</dt>
              <dd className="tabular text-right text-fg">{v}</dd>
            </div>
          ))}
        </dl>

        {rec.suggestedBase > 0 && (
          <section className="mt-6 border-l-[3px] border-petrol-600 pl-3" aria-label="Restock suggestion">
            <p className="tabular text-label-md font-semibold text-fg">Buy about {formatQty(rec.suggestedBase, product.base)}</p>
            <p className="mt-0.5 text-body-sm text-fg-2">
              Sells about {roundAds(rec.ads)} {product.base.plural} a day. This brings you to about{' '}
              {ENGINE_PARAMS.leadDays + ENGINE_PARAMS.reviewDays + ENGINE_PARAMS.safetyDays} days of stock.
            </p>
            <ConfidenceLine confidence={rec.confidence} historyDays={rec.historyDays} className="mt-1" />
            <div className="mt-3">
              {onList ? (
                <Link href="/restock?tab=list" className="inline-flex h-10 items-center gap-2 text-label-sm font-semibold text-link">
                  <Check size={18} aria-hidden /> On your restock list
                </Link>
              ) : (
                <Button
                  size="md"
                  variant="secondary"
                  icon={<ClipboardList size={18} aria-hidden />}
                  onClick={() => {
                    addToRestockList(product.id, rec.suggestedBase, true)
                    toast({ message: 'Added to restock list', detail: `${productLabel(product)} · ${formatQty(rec.suggestedBase, product.base)}` })
                  }}
                >
                  Add to restock list
                </Button>
              )}
            </div>
          </section>
        )}

        {!rec.hasEstimate && (
          <section className="mt-6 rounded-md bg-sunken px-4 py-3" aria-label="Restock suggestion">
            <p className="flex items-center gap-2 text-label-md font-semibold text-fg">
              <CircleDashed size={18} className="text-fg-3" aria-hidden /> Still learning · no suggested quantity
            </p>
            <p className="mt-1 text-body-sm text-fg-2">
              Only {rec.historyDays} {rec.historyDays === 1 ? 'day' : 'days'} of sales recorded. RestockWise needs at least{' '}
              {ENGINE_PARAMS.minHistoryDays} days to estimate how fast this sells.
              {product.threshold !== undefined && ` Your low-stock alert is ${formatQty(product.threshold, product.base)}.`}
            </p>
            <div className="mt-3">
              {onList ? (
                <Link href="/restock?tab=list" className="inline-flex h-10 items-center gap-2 text-label-sm font-semibold text-link">
                  <Check size={18} aria-hidden /> On your restock list
                </Link>
              ) : (
                <Button size="md" variant="secondary" icon={<ClipboardList size={18} aria-hidden />} onClick={() => setManualAdd(true)}>
                  Add to restock list
                </Button>
              )}
            </div>
          </section>
        )}

        <section className="mt-6" aria-labelledby="history-title">
          <h3 id="history-title" className="text-title-sm font-semibold text-fg">
            Recent changes
          </h3>
          {recent.length === 0 ? (
            <p className="mt-1 text-body-sm text-fg-2">No changes recorded in this session yet. Sales you record will appear here.</p>
          ) : (
            <ul className="mt-1 divide-y divide-line-subtle">
              {recent.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2.5 text-body-md">
                  <span>
                    <span className="text-fg">{MOVEMENT_LABEL[m.type]}</span>
                    <span className="block text-caption text-fg-3">{relativeTime(m.at)}</span>
                  </span>
                  <span className={`tabular font-medium ${m.qty < 0 ? 'text-fg' : 'text-success'}`}>
                    {m.qty > 0 ? '+' : '−'}
                    {formatQty(Math.abs(m.qty), product.base)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <AdjustSheet product={product} open={adjustOpen} onClose={() => setAdjustOpen(false)} />
      <ReceiveSheet product={product} open={receiveOpen} onClose={() => setReceiveOpen(false)} />
      <CountSheet product={product} open={countOpen} onClose={() => setCountOpen(false)} />
      <AddToListSheet open={manualAdd} initialProductId={product.id} onClose={() => setManualAdd(false)} />
    </div>
  )
}
