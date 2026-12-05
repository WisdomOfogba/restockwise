'use client'

import { Banknote, ChevronUp, CircleAlert, CreditCard, SearchX, Smartphone, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, IconButton } from '@/components/ui/button'
import { FilterChips } from '@/components/ui/chips'
import { EmptyState } from '@/components/ui/empty-state'
import { SearchField } from '@/components/ui/search-field'
import { Sheet } from '@/components/ui/sheet'
import { Stepper } from '@/components/ui/stepper'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { formatNaira, formatQty } from '@/lib/format'
import { CATEGORIES, type CategoryId, type PaymentMethod, type Product } from '@/prototype/sample-data'
import { productLabel, useProducts } from '@/prototype/selectors'
import { usePrototype, type Shortage } from '@/prototype/store'

type Filter = 'frequent' | 'all' | CategoryId

const PAYMENTS: { value: PaymentMethod; label: string; Icon: typeof Banknote }[] = [
  { value: 'cash', label: 'Cash', Icon: Banknote },
  { value: 'transfer', label: 'Transfer', Icon: Smartphone },
  { value: 'pos', label: 'POS', Icon: CreditCard },
]

function ProductTile({ product, inBasket, onAdd }: { product: Product; inBasket: number; onAdd: () => void }) {
  const out = product.stock - inBasket <= 0
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={`Add ${productLabel(product)}, ${formatNaira(product.price)}${inBasket ? `, ${inBasket} in basket` : ''}${out ? ', stock shows none left' : ''}`}
      className={cn(
        'relative flex min-h-[104px] flex-col items-start rounded-md border bg-surface p-3 text-left transition-colors duration-150 active:bg-ink-100',
        inBasket ? 'border-petrol-600 bg-selected' : 'border-line hover:border-line-strong',
      )}
    >
      <span className="line-clamp-2 pr-6 text-label-md font-semibold text-fg">{product.name}</span>
      <span className="text-body-sm text-fg-2">{product.size}</span>
      <span className="mt-auto flex w-full items-end justify-between gap-1 pt-2">
        <span className="tabular text-label-md font-semibold text-fg">{formatNaira(product.price)}</span>
        <span className={cn('tabular text-micro whitespace-nowrap', out ? 'font-medium text-critical' : 'text-fg-3')}>
          {product.stock < 0 ? 'Below zero' : out ? 'None left' : `${product.stock - inBasket} left`}
        </span>
      </span>
      {inBasket > 0 && (
        <span className="tabular absolute top-2 right-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-petrol-600 px-1.5 text-micro font-semibold text-white">
          {inBasket}
        </span>
      )}
    </button>
  )
}

function BasketList({ onEdit }: { onEdit?: (id: string) => void }) {
  const basket = usePrototype((s) => s.basket)
  const products = useProducts()
  const setBasketQty = usePrototype((s) => s.setBasketQty)
  return (
    <ul className="divide-y divide-line-subtle">
      {basket.map((l) => {
        const p = products.find((x) => x.id === l.productId)!
        const over = l.qty > p.stock
        return (
          <li key={l.productId} className="py-3">
            <div className="flex items-start justify-between gap-3">
              <button type="button" className="min-w-0 text-left" onClick={() => onEdit?.(p.id)}>
                <span className="block text-label-md font-semibold text-fg">{productLabel(p)}</span>
                <span className="tabular block text-body-sm text-fg-2">
                  {formatNaira(p.price)} each
                </span>
              </button>
              <span className="tabular shrink-0 text-label-md font-semibold text-fg">{formatNaira(p.price * l.qty)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <Stepper size="md" value={l.qty} min={0} onChange={(v) => setBasketQty(p.id, v)} label={`Quantity of ${productLabel(p)}`} />
              <IconButton label={`Remove ${productLabel(p)}`} onClick={() => setBasketQty(p.id, 0)} size="md">
                <Trash2 size={20} aria-hidden />
              </IconButton>
            </div>
            {over && (
              <p className="mt-2 text-body-sm text-warning">
                Stock shows {formatQty(p.stock, p.base)}. You can still record this sale after confirming; stock will go to{' '}
                {formatQty(p.stock - l.qty, p.base)} and be flagged for a count.
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function PaymentPicker() {
  const payment = usePrototype((s) => s.payment)
  const setPayment = usePrototype((s) => s.setPayment)
  return (
    <fieldset>
      <legend className="text-label-sm font-medium text-fg">Payment</legend>
      <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
        {PAYMENTS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={payment === value}
            onClick={() => setPayment(value)}
            className={cn(
              'flex h-12 items-center justify-center gap-1.5 rounded-md border text-label-sm',
              payment === value ? 'border-petrol-600 bg-selected font-semibold text-petrol-700' : 'border-line-strong bg-surface font-medium text-fg hover:bg-ink-50',
            )}
          >
            <Icon size={18} aria-hidden />
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function SellScreen() {
  const products = useProducts()
  const basket = usePrototype((s) => s.basket)
  const addToBasket = usePrototype((s) => s.addToBasket)
  const clearBasket = usePrototype((s) => s.clearBasket)
  const recordSale = usePrototype((s) => s.recordSale)
  const voidSale = usePrototype((s) => s.voidSale)
  const network = usePrototype((s) => s.network)
  const payment = usePrototype((s) => s.payment)
  const toast = useToast((s) => s.show)
  const [filter, setFilter] = useState<Filter>('frequent')
  const [query, setQuery] = useState('')
  const [basketOpen, setBasketOpen] = useState(false)
  const [shortages, setShortages] = useState<Shortage[] | null>(null)

  const total = basket.reduce((n, l) => n + l.qty * (products.find((p) => p.id === l.productId)?.price ?? 0), 0)
  const count = basket.reduce((n, l) => n + l.qty, 0)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) return products.filter((p) => productLabel(p).toLowerCase().includes(q))
    if (filter === 'frequent') return products.filter((p) => p.favourite).sort((a, b) => b.avgDaily - a.avgDaily)
    if (filter === 'all') return [...products].sort((a, b) => a.name.localeCompare(b.name))
    return products.filter((p) => p.category === filter)
  }, [products, query, filter])

  const finish = (allowNegative: boolean) => {
    const sale = recordSale({ allowNegative })
    setBasketOpen(false)
    setShortages(null)
    if (!sale) return
    toast({
      tone: network === 'offline' ? 'offline' : 'success',
      message: `Sale recorded · ${formatNaira(sale.total)}`,
      detail: allowNegative
        ? 'Stock is below zero and flagged for a count. Saved on this device · waiting to sync.'
        : network === 'offline'
          ? 'Saved on this device. Waiting to sync until you are back online.'
          : 'Saved on this device · waiting to sync.',
      actionLabel: 'Undo',
      onAction: () => voidSale(sale.id),
    })
  }

  /** Records straight away unless a line would take stock below zero; then asks first (FR-INV-07). */
  const record = () => {
    const sh = usePrototype.getState().shortages()
    if (sh.length > 0) {
      setBasketOpen(false)
      setShortages(sh)
      return
    }
    finish(false)
  }

  const paymentLabel = PAYMENTS.find((p) => p.value === payment)!.label

  return (
    <div className="lg:flex lg:h-dvh">
      <div className="min-w-0 flex-1 lg:overflow-y-auto">
        <div className="mx-auto max-w-xl px-4 pt-4 pb-28 md:max-w-3xl lg:max-w-none lg:px-8 lg:pt-8 lg:pb-8">
          <h1 className="text-title-lg font-semibold text-fg">Sell</h1>
          <SearchField className="mt-3" value={query} onChange={setQuery} placeholder="Search products to sell" label="Search products to sell" />
          {!query && (
            <FilterChips
              className="mt-3"
              value={filter}
              onChange={setFilter}
              label="Product group"
              options={[
                { value: 'frequent' as Filter, label: 'Frequent' },
                { value: 'all' as Filter, label: 'All' },
                ...CATEGORIES.map((c) => ({ value: c.id as Filter, label: c.label })),
              ]}
            />
          )}
          {list.length === 0 ? (
            <EmptyState icon={SearchX} title={`No products match “${query}”`}>
              Check the spelling or clear the search.
            </EmptyState>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2 min-[390px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((p) => (
                <ProductTile
                  key={p.id}
                  product={p}
                  inBasket={basket.find((l) => l.productId === p.id)?.qty ?? 0}
                  onAdd={() => addToBasket(p.id)}
                />
              ))}
            </div>
          )}
          <p className="mt-4 text-caption text-fg-3">Tap a product to add one. Prices are illustrative sample data.</p>
        </div>
      </div>

      {/* Desktop basket panel */}
      <aside className="hidden w-[380px] shrink-0 flex-col border-l border-line bg-surface lg:flex" aria-label="Current sale">
        <div className="flex h-16 items-center justify-between border-b border-line px-6">
          <h2 className="text-title-sm font-semibold text-fg">Current sale</h2>
          {count > 0 && (
            <Button variant="tertiary" size="sm" onClick={clearBasket}>
              Clear
            </Button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          {basket.length === 0 ? (
            <p className="py-10 text-center text-body-md text-fg-2">Tap products to add them to this sale.</p>
          ) : (
            <BasketList />
          )}
        </div>
        <div className="space-y-4 border-t border-line px-6 py-5">
          <PaymentPicker />
          <div className="flex items-baseline justify-between">
            <span className="text-body-md text-fg-2">
              Total · <span className="tabular">{count}</span> {count === 1 ? 'item' : 'items'}
            </span>
            <span className="tabular text-title-lg font-semibold text-fg">{formatNaira(total)}</span>
          </div>
          <Button block size="xl" disabled={count === 0} onClick={record}>
            Record sale
          </Button>
        </div>
      </aside>

      {/* Phone basket bar */}
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-20 border-t border-line bg-surface px-3 py-2 lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-2">
            <button
              type="button"
              onClick={() => setBasketOpen(true)}
              className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left hover:bg-sunken"
              aria-label={`Review basket: ${count} items, ${formatNaira(total)}`}
            >
              <ChevronUp size={20} className="shrink-0 text-fg-2" aria-hidden />
              <span className="min-w-0">
                <span className="tabular block text-title-md font-semibold text-fg">{formatNaira(total)}</span>
                <span className="tabular block text-caption text-fg-2">
                  {count} {count === 1 ? 'item' : 'items'} · {paymentLabel}
                </span>
              </span>
            </button>
            <Button size="xl" onClick={record} className="px-4 max-[359px]:px-3">
              Record sale
            </Button>
          </div>
        </div>
      )}

      <Sheet
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        title="Review sale"
        description={`${count} ${count === 1 ? 'item' : 'items'}`}
        footer={
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-body-md text-fg-2">Total</span>
              <span className="tabular text-title-lg font-semibold text-fg">{formatNaira(total)}</span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="xl"
                onClick={() => {
                  clearBasket()
                  setBasketOpen(false)
                }}
              >
                Clear
              </Button>
              <Button block size="xl" disabled={count === 0} onClick={record}>
                Record sale
              </Button>
            </div>
          </div>
        }
      >
        <BasketList />
        <div className="mt-4">
          <PaymentPicker />
        </div>
      </Sheet>

      <Sheet
        open={!!shortages}
        onClose={() => setShortages(null)}
        title="Stock will go below zero"
        description="Your stock count shows less than you are selling."
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" size="xl" onClick={() => setShortages(null)}>
              Go back
            </Button>
            <Button block size="xl" onClick={() => finish(true)}>
              Record sale anyway
            </Button>
          </div>
        }
      >
        <ul className="divide-y divide-line-subtle border-y border-line-subtle">
          {shortages?.map((sh) => {
            const p = products.find((x) => x.id === sh.productId)!
            return (
              <li key={sh.productId} className="py-3">
                <p className="text-label-md font-semibold text-fg">{productLabel(p)}</p>
                <dl className="mt-1 grid grid-cols-2 gap-y-0.5 text-body-md">
                  <dt className="text-fg-2">Stock now</dt>
                  <dd className="tabular text-right text-fg">{formatQty(sh.stock, p.base)}</dd>
                  <dt className="text-fg-2">Selling</dt>
                  <dd className="tabular text-right text-fg">{formatQty(sh.qty, p.base)}</dd>
                  <dt className="font-medium text-fg">Stock after</dt>
                  <dd className="tabular text-right font-semibold text-critical">{formatQty(sh.after, p.base)}</dd>
                </dl>
              </li>
            )
          })}
        </ul>
        <div className="mt-4 flex gap-2 text-body-sm text-fg-2">
          <CircleAlert size={18} className="mt-0.5 shrink-0 text-critical" aria-hidden />
          <p>
            If the sale really happened, record it. Nothing is rounded to zero: the stock will show a negative balance and the
            product will be flagged so you can count it and enter the real number.
          </p>
        </div>
      </Sheet>
    </div>
  )
}
