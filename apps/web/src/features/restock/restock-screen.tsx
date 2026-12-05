'use client'

import { Check, CircleAlert, CircleCheck, CircleDashed, ClipboardCheck, ClipboardList, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { ConfidenceLine } from '@/components/inventory/confidence'
import { Button, IconButton } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { PageTitle, SampleDataNote } from '@/components/ui/section'
import { Segmented } from '@/components/ui/segmented'
import { Sheet } from '@/components/ui/sheet'
import { Stepper } from '@/components/ui/stepper'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { formatDaysLeft, formatNaira, formatPackBreakdown, formatQty } from '@/lib/format'
import { ENGINE_PARAMS, byUrgency, roundAds, type Recommendation } from '@/prototype/restock'
import type { Product } from '@/prototype/sample-data'
import { packNote, productLabel, useProducts, useRecommendations } from '@/prototype/selectors'
import { usePrototype, type RestockItem } from '@/prototype/store'
import { CountSheet } from '@/features/stock/stock-sheets'
import { AddToListSheet } from './add-to-list-sheet'

type Tab = 'suggestions' | 'list'

function statusText(p: Product, r: Recommendation) {
  if (r.health === 'count-required') return { text: `Stock count required · balance ${formatQty(p.stock, p.base)}`, tone: 'font-medium text-critical' }
  if (r.health === 'out') return { text: 'Out of stock', tone: 'font-medium text-critical' }
  if (r.health === 'learning-low') return { text: `${formatQty(p.stock, p.base)} left · below your alert of ${p.threshold}`, tone: 'text-warning' }
  if (r.health === 'learning') return { text: `${formatQty(p.stock, p.base)} in stock`, tone: 'text-fg-2' }
  return { text: `${formatQty(p.stock, p.base)} left · ${formatDaysLeft(r.daysLeft)}`, tone: 'text-warning' }
}

function OnListButton({ product: p, onAdd }: { product: Product; onAdd: () => void }) {
  const restockList = usePrototype((s) => s.restockList)
  const removeFromRestockList = usePrototype((s) => s.removeFromRestockList)
  const onList = restockList.find((i) => i.productId === p.id && !i.bought)
  if (onList) {
    return (
      <Button
        variant="tertiary"
        size="sm"
        className="text-success"
        icon={<Check size={18} aria-hidden />}
        aria-label={`On list, ${formatQty(onList.qty, p.base)}. Remove ${productLabel(p)} from list`}
        onClick={() => removeFromRestockList(p.id)}
      >
        On list
      </Button>
    )
  }
  return (
    <Button size="sm" variant="secondary" icon={<Plus size={18} aria-hidden />} onClick={onAdd}>
      Add to list
    </Button>
  )
}

/** Demand-based suggestion: enough history, quantity in individual units. */
function SuggestionItem({ product: p, rec, focused, onExplain }: { product: Product; rec: Recommendation; focused: boolean; onExplain: () => void }) {
  const addToRestockList = usePrototype((s) => s.addToRestockList)
  const toast = useToast((s) => s.show)
  const status = statusText(p, rec)
  const cover = ENGINE_PARAMS.leadDays + ENGINE_PARAMS.reviewDays + ENGINE_PARAMS.safetyDays
  const breakdown = formatPackBreakdown(rec.suggestedBase, p.base, p.pack)
  return (
    <li id={`s-${p.id}`} className={cn('scroll-mt-20 px-4 py-4', focused && 'bg-selected')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-label-md font-semibold text-fg">{productLabel(p)}</h3>
          <p className={cn('mt-0.5 text-body-sm', status.tone)}>{status.text}</p>
        </div>
        <div className="shrink-0">
          <OnListButton
            product={p}
            onAdd={() => {
              addToRestockList(p.id, rec.suggestedBase, true)
              toast({ message: 'Added to restock list', detail: `${productLabel(p)} · ${formatQty(rec.suggestedBase, p.base)}` })
            }}
          />
        </div>
      </div>
      <div className="mt-3 border-l-[3px] border-petrol-600 pl-3">
        <p className="tabular text-label-md font-semibold text-fg">
          Buy about {formatQty(rec.suggestedBase, p.base)}
          {breakdown && <span className="font-normal text-fg-2"> · {breakdown}</span>}
        </p>
        <p className="mt-0.5 text-body-sm text-fg-2">
          Sells about {roundAds(rec.ads)} {rec.ads === 1 ? p.base.singular : p.base.plural} a day. This brings you to about {cover} days of stock.
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3">
          <ConfidenceLine confidence={rec.confidence} historyDays={rec.historyDays} />
          <button type="button" onClick={onExplain} className="h-8 text-caption font-semibold text-link underline-offset-2 hover:underline">
            How was this worked out?
          </button>
        </div>
      </div>
    </li>
  )
}

/** Unreconciled balance: no quantity until the retailer counts (FR-INV-07, FR-ENG-13). */
function CountRequiredItem({ product: p, focused, onCount }: { product: Product; focused: boolean; onCount: () => void }) {
  return (
    <li id={`s-${p.id}`} className={cn('scroll-mt-20 px-4 py-4', focused && 'bg-selected')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-label-md font-semibold text-fg">{productLabel(p)}</h3>
          <p className="mt-0.5 text-body-sm font-medium text-critical">Stock count required · balance {formatQty(p.stock, p.base)}</p>
        </div>
        <Button size="sm" className="shrink-0" icon={<ClipboardCheck size={18} aria-hidden />} onClick={onCount}>
          Count stock
        </Button>
      </div>
      <div className="mt-3 flex gap-2 rounded-md border border-critical-line bg-critical-bg px-3 py-2.5">
        <CircleAlert size={18} className="mt-0.5 shrink-0 text-critical" aria-hidden />
        <p className="text-body-sm text-fg">
          {p.stock < 0
            ? 'The recorded balance is negative, so it can’t be used to work out how much to buy.'
            : 'A stock discrepancy on this product hasn’t been reconciled yet.'}{' '}
          Count what you have to get a reliable restock suggestion.
        </p>
      </div>
    </li>
  )
}

/** Not enough history: no demand-based quantity. Manual add only. */
function LearningItem({ product: p, rec, focused, onAdd }: { product: Product; rec: Recommendation; focused: boolean; onAdd: () => void }) {
  const status = statusText(p, rec)
  return (
    <li id={`s-${p.id}`} className={cn('scroll-mt-20 px-4 py-4', focused && 'bg-selected')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-label-md font-semibold text-fg">{productLabel(p)}</h3>
          <p className={cn('mt-0.5 text-body-sm', status.tone)}>{status.text}</p>
        </div>
        <div className="shrink-0">
          <OnListButton product={p} onAdd={onAdd} />
        </div>
      </div>
      <div className="mt-3 flex gap-2 rounded-md bg-sunken px-3 py-2.5">
        <CircleDashed size={18} className="mt-0.5 shrink-0 text-fg-3" aria-hidden />
        <div>
          <p className="text-label-sm font-semibold text-fg">Still learning · no suggested quantity</p>
          <p className="mt-0.5 text-body-sm text-fg-2">
            Only {rec.historyDays} {rec.historyDays === 1 ? 'day' : 'days'} of sales recorded. RestockWise needs at least{' '}
            {ENGINE_PARAMS.minHistoryDays} days to estimate how fast this sells, so any number now would be a guess. Add it yourself
            if you need it.
          </p>
        </div>
      </div>
    </li>
  )
}

function ExplainSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const recs = useRecommendations()
  if (!product) return null
  const r = recs.get(product.id)!
  const { leadDays, safetyDays, reviewDays } = ENGINE_PARAMS
  const b = product.base
  const rows: [string, string][] = [
    ['Average sold per day', `${roundAds(r.ads)} ${b.plural}`],
    ['Days until you next restock', `${reviewDays} days`],
    ['Days to get to market', `${leadDays} day`],
    ['Spare stock kept', `${safetyDays} days`],
    ['Stock to aim for', formatQty(Math.ceil(r.targetStock), b)],
    ['Stock now', formatQty(Math.max(0, product.stock), b)],
  ]
  return (
    <Sheet open onClose={onClose} title="How this was worked out" description={productLabel(product)}>
      <dl className="divide-y divide-line-subtle border-y border-line-subtle text-body-md">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="text-fg-2">{k}</dt>
            <dd className="tabular text-right text-fg">{v}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="font-semibold text-fg">Suggestion</dt>
          <dd className="tabular text-right font-semibold text-fg">{formatQty(r.suggestedBase, b)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-body-sm text-fg-2">
        Stock to aim for minus stock now, in single {b.plural}. It is not rounded up to{' '}
        {product.pack ? `${product.pack.unit.plural} (${packNote(product)})` : 'packs'}, so you decide how to buy it.
      </p>
      <p className="mt-2 text-caption text-fg-3">Prototype: the sales rate comes from sample data and these settings are fixed.</p>
      <div className="mt-3">
        <ConfidenceLine confidence={r.confidence} historyDays={r.historyDays} />
      </div>
    </Sheet>
  )
}

function ListRow({ item, product: p, onBought }: { item: RestockItem; product: Product; onBought: () => void }) {
  const setRestockQty = usePrototype((s) => s.setRestockQty)
  const removeFromRestockList = usePrototype((s) => s.removeFromRestockList)
  const addToRestockList = usePrototype((s) => s.addToRestockList)
  const toast = useToast((s) => s.show)
  const breakdown = formatPackBreakdown(item.qty, p.base, p.pack)
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-label-md font-semibold text-fg">{productLabel(p)}</p>
          <p className="tabular text-body-sm text-fg-2">
            {breakdown ? `${breakdown} · ` : ''}about {formatNaira(item.qty * p.cost)}
          </p>
        </div>
        <IconButton
          size="md"
          label={`Remove ${productLabel(p)} from list`}
          onClick={() => {
            const qty = item.qty
            removeFromRestockList(p.id)
            toast({ message: 'Removed from list', detail: productLabel(p), actionLabel: 'Undo', onAction: () => addToRestockList(p.id, qty, item.fromSuggestion) })
          }}
          className="-mt-1 -mr-2"
        >
          <Trash2 size={20} aria-hidden />
        </IconButton>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Stepper size="md" value={item.qty} min={1} onChange={(v) => setRestockQty(p.id, v)} label={`${productLabel(p)} quantity in ${p.base.plural}`} />
          <span className="text-body-sm text-fg-2">{item.qty === 1 ? p.base.singular : p.base.plural}</span>
        </div>
        <Button size="md" variant="secondary" icon={<Check size={18} aria-hidden />} onClick={onBought}>
          Mark bought
        </Button>
      </div>
    </li>
  )
}

function BoughtSheet({ item, product, onClose }: { item: RestockItem | null; product: Product | null; onClose: () => void }) {
  const markBought = usePrototype((s) => s.markBought)
  const undoBought = usePrototype((s) => s.undoBought)
  const toast = useToast((s) => s.show)
  const [qty, setQty] = useState(0)
  useEffect(() => {
    if (item) setQty(item.qty)
  }, [item])
  if (!item || !product) return null
  const confirm = () => {
    markBought(product.id, qty)
    onClose()
    toast({
      message: `${productLabel(product)} bought`,
      detail: `Stock is now ${formatQty(product.stock + qty, product.base)}`,
      actionLabel: 'Undo',
      onAction: () => undoBought(product.id),
    })
  }
  return (
    <Sheet
      open
      onClose={onClose}
      title="Mark as bought"
      description={productLabel(product)}
      footer={
        <div className="space-y-2">
          <Button block size="xl" onClick={confirm} disabled={qty <= 0}>
            Add {formatQty(qty, product.base)} to stock
          </Button>
          <p className="text-center text-caption text-fg-3">Change the number if you bought a different amount.</p>
        </div>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-label-sm font-medium text-fg">Bought, in {product.base.plural}</span>
        <Stepper value={qty} onChange={setQty} min={1} label={`Quantity bought in ${product.base.plural}`} />
      </div>
      {formatPackBreakdown(qty, product.base, product.pack) && (
        <p className="tabular mt-2 text-body-sm text-fg-2">= {formatPackBreakdown(qty, product.base, product.pack)}</p>
      )}
      <dl className="mt-5 grid grid-cols-2 rounded-md bg-sunken px-4 py-3 text-body-md">
        <dt className="text-fg-2">On your list</dt>
        <dd className="tabular text-right text-fg">{formatQty(item.qty, product.base)}</dd>
        <dt className="mt-1 text-fg-2">Stock now</dt>
        <dd className="tabular mt-1 text-right text-fg">{formatQty(product.stock, product.base)}</dd>
        <dt className="mt-1 font-medium text-fg">Stock after</dt>
        <dd className="tabular mt-1 text-right font-semibold text-fg">{formatQty(product.stock + qty, product.base)}</dd>
      </dl>
    </Sheet>
  )
}

function RestockList({ onAdd }: { onAdd: () => void }) {
  const products = useProducts()
  const restockList = usePrototype((s) => s.restockList)
  const undoBought = usePrototype((s) => s.undoBought)
  const clearBought = usePrototype((s) => s.clearBought)
  const [buying, setBuying] = useState<string | null>(null)

  const toBuy = restockList.filter((i) => !i.bought)
  const bought = restockList.filter((i) => i.bought)
  const find = (id: string) => products.find((p) => p.id === id)!
  const total = toBuy.reduce((n, i) => n + i.qty * find(i.productId).cost, 0)
  const buyingItem = toBuy.find((i) => i.productId === buying) ?? null

  if (toBuy.length === 0 && bought.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-surface">
        <EmptyState
          icon={ClipboardList}
          title="Your restock list is empty"
          action={
            <Button variant="secondary" size="md" icon={<Plus size={18} aria-hidden />} onClick={onAdd}>
              Add a product
            </Button>
          }
        >
          Add suggestions, or any product you want to buy on your next market trip.
        </EmptyState>
      </div>
    )
  }

  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line-subtle px-4 py-3">
          <div>
            <p className="text-caption text-fg-2">Estimated total · {toBuy.length} to buy</p>
            <p className="tabular text-title-lg font-semibold text-fg">{formatNaira(total)}</p>
          </div>
          <Button variant="secondary" size="md" icon={<Plus size={18} aria-hidden />} onClick={onAdd}>
            Add
          </Button>
        </div>
        {toBuy.length === 0 ? (
          <p className="px-4 py-6 text-center text-body-md text-fg-2">Everything on your list is bought.</p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {toBuy.map((i) => (
              <ListRow key={i.productId} item={i} product={find(i.productId)} onBought={() => setBuying(i.productId)} />
            ))}
          </ul>
        )}
      </div>
      <p className="mt-2 text-caption text-fg-3">
        Quantities are in single units. Estimate uses sample cost prices; market prices vary. This list works without any supplier.
      </p>

      {bought.length > 0 && (
        <section className="mt-6" aria-labelledby="bought-title">
          <div className="flex items-center justify-between">
            <h3 id="bought-title" className="text-title-sm font-semibold text-fg">
              Bought <span className="tabular font-normal text-fg-2">{bought.length}</span>
            </h3>
            <Button variant="tertiary" size="sm" onClick={clearBought}>
              Clear bought
            </Button>
          </div>
          <ul className="mt-1 divide-y divide-line-subtle">
            {bought.map((i) => {
              const p = find(i.productId)
              return (
                <li key={i.productId} className="flex items-center gap-3 py-2.5">
                  <CircleCheck size={20} className="shrink-0 text-success" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-md text-fg-2 line-through decoration-ink-300">{productLabel(p)}</span>
                    <span className="tabular block text-caption text-fg-3">{formatQty(i.qty, p.base)} · added to stock</span>
                  </span>
                  <Button variant="tertiary" size="sm" icon={<RotateCcw size={16} aria-hidden />} onClick={() => undoBought(p.id)}>
                    Undo
                  </Button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <BoughtSheet item={buyingItem} product={buyingItem ? find(buyingItem.productId) : null} onClose={() => setBuying(null)} />
    </div>
  )
}

export function RestockScreen() {
  const params = useSearchParams()
  const products = useProducts()
  const recs = useRecommendations()
  const restockList = usePrototype((s) => s.restockList)
  const addToRestockList = usePrototype((s) => s.addToRestockList)
  const toast = useToast((s) => s.show)
  const [tab, setTab] = useState<Tab>(params.get('tab') === 'list' ? 'list' : 'suggestions')
  const [explain, setExplain] = useState<Product | null>(null)
  const [countingId, setCountingId] = useState<string | null>(null)
  const [adding, setAdding] = useState<{ productId: string | null } | null>(
    params.get('add') ? { productId: params.get('add') } : null,
  )
  const focus = params.get('focus')

  useEffect(() => {
    if (focus) document.getElementById(`s-${focus}`)?.scrollIntoView({ block: 'center' })
  }, [focus])

  const items = useMemo(
    () => products.map((p) => ({ product: p, rec: recs.get(p.id)! })).sort((a, b) => byUrgency(a.rec, b.rec)),
    [products, recs],
  )
  const countRequired = items.filter((i) => i.rec.health === 'count-required')
  const estimated = items.filter((i) => i.rec.hasEstimate && i.rec.suggestedBase > 0 && ['out', 'low'].includes(i.rec.health))
  // Only still-learning products that also need attention. Healthy ones stay in Stock and the manual picker.
  const learning = items.filter((i) => !i.rec.hasEstimate && (i.rec.health === 'out' || i.rec.health === 'learning-low'))
  const groups = [
    { title: 'Out of stock', items: estimated.filter((i) => i.rec.health === 'out') },
    { title: 'Running low', items: estimated.filter((i) => i.rec.health === 'low') },
  ].filter((g) => g.items.length > 0)
  const listCount = restockList.filter((i) => !i.bought).length
  const notOnList = estimated.filter((n) => !restockList.some((i) => i.productId === n.product.id && !i.bought))

  const suggestions = (
    <div>
      {countRequired.length > 0 && (
        <section className="mb-6" aria-label="Stock count required">
          <h2 className="text-label-sm font-semibold text-critical">
            Stock count required <span className="tabular font-normal">{countRequired.length}</span>
          </h2>
          <p className="mt-0.5 text-caption text-fg-3">No suggestions for these until you count them.</p>
          <ul className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
            {countRequired.map(({ product }) => (
              <CountRequiredItem key={product.id} product={product} focused={focus === product.id} onCount={() => setCountingId(product.id)} />
            ))}
          </ul>
        </section>
      )}
      {estimated.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState icon={CircleCheck} title="Nothing to restock right now">
            Suggestions appear here when a product is likely to run out before your next market trip.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 text-body-md text-fg-2">
              <span className="tabular font-semibold text-fg">{estimated.length}</span> may run out before your next restock.
            </p>
            {notOnList.length > 1 && (
              <Button
                variant="tertiary"
                size="sm"
                onClick={() => {
                  notOnList.forEach((n) => addToRestockList(n.product.id, n.rec.suggestedBase, true))
                  toast({ message: `${notOnList.length} items added to restock list` })
                }}
              >
                Add all to list
              </Button>
            )}
          </div>
          {groups.map((g) => (
            <section key={g.title} className="mt-4" aria-label={g.title}>
              <h2 className="text-label-sm font-semibold text-fg-2">
                {g.title} <span className="tabular font-normal">{g.items.length}</span>
              </h2>
              <ul className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
                {g.items.map(({ product, rec }) => (
                  <SuggestionItem key={product.id} product={product} rec={rec} focused={focus === product.id} onExplain={() => setExplain(product)} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
      {learning.length > 0 && (
        <section className="mt-6" aria-label="Still learning">
          <h2 className="text-label-sm font-semibold text-fg-2">
            Still learning · not enough sales data <span className="tabular font-normal">{learning.length}</span>
          </h2>
          <p className="mt-0.5 text-caption text-fg-3">
            Low or out of stock, but too new for a suggested quantity. You can still add them to your list.
          </p>
          <ul className="mt-2 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface">
            {learning.map(({ product, rec }) => (
              <LearningItem key={product.id} product={product} rec={rec} focused={focus === product.id} onAdd={() => setAdding({ productId: product.id })} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-xl px-4 pt-4 pb-6 md:max-w-3xl xl:max-w-6xl lg:px-8 lg:pt-8">
      <PageTitle title="Restock" subtitle="Suggestions from your sales, and your shopping list for the market" />

      <Segmented
        className="mt-4 xl:hidden"
        value={tab}
        onChange={setTab}
        label="Restock view"
        options={[
          { value: 'suggestions', label: 'Suggestions', count: estimated.length + countRequired.length },
          { value: 'list', label: 'Restock list', count: listCount },
        ]}
      />

      <div className="mt-4 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)] xl:items-start xl:gap-8">
        <div className={cn(tab !== 'suggestions' && 'max-xl:hidden')}>
          <h2 className="mb-3 hidden text-title-md font-semibold text-fg xl:block">Suggestions</h2>
          {suggestions}
        </div>
        <div className={cn('xl:sticky xl:top-8', tab !== 'list' && 'max-xl:hidden')}>
          <h2 className="mb-3 hidden text-title-md font-semibold text-fg xl:block">
            Restock list <span className="tabular font-normal text-fg-2">{listCount}</span>
          </h2>
          <RestockList onAdd={() => setAdding({ productId: null })} />
        </div>
      </div>

      <SampleDataNote className="mt-6" />
      <ExplainSheet product={explain} onClose={() => setExplain(null)} />
      {countingId && products.find((p) => p.id === countingId) && (
        <CountSheet product={products.find((p) => p.id === countingId)!} open onClose={() => setCountingId(null)} />
      )}
      <AddToListSheet open={!!adding} initialProductId={adding?.productId} onClose={() => setAdding(null)} />
    </div>
  )
}
