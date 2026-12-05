'use client'

import { Minus, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { SearchField } from '@/components/ui/search-field'
import { Sheet } from '@/components/ui/sheet'
import { Stepper } from '@/components/ui/stepper'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { formatPackBreakdown, formatQty } from '@/lib/format'
import type { Product } from '@/prototype/sample-data'
import { productLabel } from '@/prototype/selectors'
import { usePrototype, type AdjustReason } from '@/prototype/store'

const REMOVE_REASONS: { value: AdjustReason; label: string }[] = [
  { value: 'damaged', label: 'Damaged' },
  { value: 'expired', label: 'Expired' },
  { value: 'lost', label: 'Missing or stolen' },
  { value: 'personal', label: 'Used at home' },
  { value: 'correction-down', label: 'Count correction' },
]
const ADD_REASONS: { value: AdjustReason; label: string }[] = [
  { value: 'found', label: 'Found extra' },
  { value: 'correction-up', label: 'Count correction' },
]

export function AdjustSheet({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const adjustStock = usePrototype((s) => s.adjustStock)
  const toast = useToast((s) => s.show)
  const [direction, setDirection] = useState<'remove' | 'add'>('remove')
  const [reason, setReason] = useState<AdjustReason | null>(null)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (open) {
      setDirection('remove')
      setReason(null)
      setQty(1)
    }
  }, [open])

  const reasons = direction === 'remove' ? REMOVE_REASONS : ADD_REASONS
  const delta = direction === 'remove' ? -qty : qty
  const after = product.stock + delta

  const save = () => {
    if (!reason) return
    adjustStock(product.id, delta, reason)
    onClose()
    toast({
      message: `${productLabel(product)} adjusted`,
      detail: `Now ${formatQty(after, product.base)}`,
      actionLabel: 'Undo',
      onAction: () => adjustStock(product.id, -delta, delta < 0 ? 'correction-up' : 'correction-down'),
    })
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Adjust stock"
      description={productLabel(product)}
      footer={
        <Button block size="xl" disabled={!reason || qty === 0} onClick={save}>
          {reason ? `Save · ${direction === 'remove' ? 'remove' : 'add'} ${formatQty(qty, product.base)}` : 'Choose a reason'}
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Direction">
        {(['remove', 'add'] as const).map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={direction === d}
            onClick={() => {
              setDirection(d)
              setReason(null)
            }}
            className={cn(
              'flex h-12 items-center justify-center gap-2 rounded-md border text-label-md',
              direction === d ? 'border-petrol-600 bg-selected font-semibold text-petrol-700' : 'border-line-strong bg-surface font-medium text-fg',
            )}
          >
            {d === 'remove' ? <Minus size={20} aria-hidden /> : <Plus size={20} aria-hidden />}
            {d === 'remove' ? 'Remove stock' : 'Add stock'}
          </button>
        ))}
      </div>

      <fieldset className="mt-5">
        <legend className="text-label-sm font-medium text-fg">Reason</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {reasons.map((r) => (
            <button
              key={r.value}
              type="button"
              aria-pressed={reason === r.value}
              onClick={() => setReason(r.value)}
              className={cn(
                'h-10 rounded-full border px-4 text-label-sm',
                reason === r.value ? 'border-petrol-600 bg-petrol-600 font-semibold text-white' : 'border-line-strong bg-surface font-medium text-fg hover:bg-ink-50',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="text-label-sm font-medium text-fg">How many {product.base.plural}?</span>
        <Stepper value={qty} onChange={setQty} min={1} max={direction === 'remove' ? Math.max(1, product.stock) : 9999} label={`Quantity in ${product.base.plural}`} />
      </div>

      <dl className="mt-5 grid grid-cols-2 rounded-md bg-sunken px-4 py-3 text-body-md">
        <dt className="text-fg-2">Stock now</dt>
        <dd className="tabular text-right text-fg">{formatQty(product.stock, product.base)}</dd>
        <dt className="mt-1 font-medium text-fg">Stock after</dt>
        <dd className={cn('tabular mt-1 text-right font-semibold', after < 0 ? 'text-critical' : 'text-fg')}>
          {formatQty(after, product.base)}
        </dd>
      </dl>
    </Sheet>
  )
}

export function ReceiveSheet({
  product: initial,
  open,
  onClose,
}: {
  product: Product | null
  open: boolean
  onClose: () => void
}) {
  const products = usePrototype((s) => s.products)
  const receiveStock = usePrototype((s) => s.receiveStock)
  const adjustStock = usePrototype((s) => s.adjustStock)
  const toast = useToast((s) => s.show)
  const [productId, setProductId] = useState<string | null>(initial?.id ?? null)
  const [qty, setQty] = useState(1)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (open) {
      setProductId(initial?.id ?? null)
      setQty(initial?.pack?.factor ?? 1)
      setQuery('')
    }
  }, [open, initial])

  const product = products.find((p) => p.id === productId) ?? null
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => !q || productLabel(p).toLowerCase().includes(q)).slice(0, 8)
  }, [products, query])

  const save = () => {
    if (!product || qty <= 0) return
    receiveStock(product.id, qty)
    onClose()
    toast({
      message: `Received ${formatQty(qty, product.base)}`,
      detail: `${productLabel(product)} · now ${formatQty(product.stock + qty, product.base)}`,
      actionLabel: 'Undo',
      onAction: () => adjustStock(product.id, -qty, 'correction-down'),
    })
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Receive stock"
      description={product ? productLabel(product) : 'Choose the product you bought'}
      footer={
        product ? (
          <Button block size="xl" onClick={save} disabled={qty <= 0}>
            Add {formatQty(qty, product.base)} to stock
          </Button>
        ) : undefined
      }
    >
      {!product ? (
        <div>
          <SearchField value={query} onChange={setQuery} placeholder="Search products" label="Search products" />
          <ul className="mt-2 divide-y divide-line-subtle">
            {matches.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setProductId(p.id)
                    setQty(p.pack?.factor ?? 1)
                  }}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-ink-50"
                >
                  <span className="text-label-md font-medium text-fg">{productLabel(p)}</span>
                  <span className="tabular text-body-sm text-fg-2">{formatQty(p.stock, p.base)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-label-sm font-medium text-fg">Quantity in {product.base.plural}</span>
            <Stepper value={qty} onChange={setQty} min={1} label={`Quantity received in ${product.base.plural}`} />
          </div>
          {product.pack && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-body-sm text-fg-2">Quick add:</span>
              {[1, 2, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQty(n * product.pack!.factor)}
                  className="h-9 rounded-full border border-line-strong bg-surface px-3 text-label-sm font-medium text-fg hover:bg-ink-50"
                >
                  {formatQty(n, product.pack!.unit)}
                </button>
              ))}
            </div>
          )}
          <dl className="mt-5 grid grid-cols-2 rounded-md bg-sunken px-4 py-3 text-body-md">
            <dt className="text-fg-2">Receiving</dt>
            <dd className="tabular text-right text-fg">
              {formatPackBreakdown(qty, product.base, product.pack) ?? formatQty(qty, product.base)}
            </dd>
            <dt className="mt-1 text-fg-2">Stock now</dt>
            <dd className="tabular mt-1 text-right text-fg">{formatQty(product.stock, product.base)}</dd>
            <dt className="mt-1 font-medium text-fg">Stock after</dt>
            <dd className="tabular mt-1 text-right font-semibold text-fg">{formatQty(product.stock + qty, product.base)}</dd>
          </dl>
          {!initial && (
            <Button variant="tertiary" size="md" className="mt-3 -ml-3" onClick={() => setProductId(null)}>
              Choose a different product
            </Button>
          )}
        </div>
      )}
    </Sheet>
  )
}

/** Reconciliation: enter the counted quantity. Resolves open discrepancies (FR-INV-07). */
export function CountSheet({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const countStock = usePrototype((s) => s.countStock)
  const toast = useToast((s) => s.show)
  const [qty, setQty] = useState(0)
  useEffect(() => {
    if (open) setQty(Math.max(0, product.stock))
  }, [open, product.stock])
  const delta = qty - product.stock
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Count stock"
      description={productLabel(product)}
      footer={
        <Button
          block
          size="xl"
          onClick={() => {
            countStock(product.id, qty)
            onClose()
            toast({ message: 'Stock count saved', detail: `${productLabel(product)} · now ${formatQty(qty, product.base)}` })
          }}
        >
          Save count · {formatQty(qty, product.base)}
        </Button>
      }
    >
      <p className="text-body-md text-fg-2">Count what is on the shelf and in storage, then enter the number.</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-label-sm font-medium text-fg">Counted {product.base.plural}</span>
        <Stepper value={qty} onChange={setQty} min={0} label={`Counted quantity in ${product.base.plural}`} />
      </div>
      <dl className="mt-5 grid grid-cols-2 rounded-md bg-sunken px-4 py-3 text-body-md">
        <dt className="text-fg-2">Recorded stock</dt>
        <dd className={cn('tabular text-right', product.stock < 0 ? 'font-semibold text-critical' : 'text-fg')}>
          {formatQty(product.stock, product.base)}
        </dd>
        <dt className="mt-1 font-medium text-fg">Correction</dt>
        <dd className="tabular mt-1 text-right font-semibold text-fg">
          {delta === 0 ? 'None' : `${delta > 0 ? '+' : '−'}${formatQty(Math.abs(delta), product.base)}`}
        </dd>
      </dl>
    </Sheet>
  )
}
