'use client'

import { Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { SearchField } from '@/components/ui/search-field'
import { Sheet } from '@/components/ui/sheet'
import { Stepper } from '@/components/ui/stepper'
import { useToast } from '@/components/ui/toast'
import { formatNaira, formatPackBreakdown, formatQty } from '@/lib/format'
import type { Product } from '@/prototype/sample-data'
import { packNote, productLabel, useProducts, useRecommendations } from '@/prototype/selectors'
import { usePrototype } from '@/prototype/store'

/**
 * Manual add to the restock list. The retailer chooses the quantity in individual units.
 * Works for any product, including ones with no recommendation (still learning).
 */
export function AddToListSheet({
  open,
  onClose,
  initialProductId,
}: {
  open: boolean
  onClose: () => void
  initialProductId?: string | null
}) {
  const products = useProducts()
  const recs = useRecommendations()
  const restockList = usePrototype((s) => s.restockList)
  const addToRestockList = usePrototype((s) => s.addToRestockList)
  const toast = useToast((s) => s.show)
  const [query, setQuery] = useState('')
  const [productId, setProductId] = useState<string | null>(null)
  const [qty, setQty] = useState(1)

  const pick = (p: Product) => {
    const r = recs.get(p.id)!
    setProductId(p.id)
    setQty(r.suggestedBase > 0 ? r.suggestedBase : 1)
  }

  useEffect(() => {
    if (!open) return
    setQuery('')
    const initial = products.find((p) => p.id === initialProductId)
    if (initial) pick(initial)
    else setProductId(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialProductId])

  const product = products.find((p) => p.id === productId) ?? null
  const rec = product ? recs.get(product.id)! : null
  const available = useMemo(
    () =>
      products.filter(
        (p) =>
          !restockList.some((i) => i.productId === p.id && !i.bought) &&
          productLabel(p).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [products, restockList, query],
  )

  const confirm = () => {
    if (!product || !rec) return
    addToRestockList(product.id, qty, rec.suggestedBase > 0)
    onClose()
    toast({ message: 'Added to restock list', detail: `${productLabel(product)} · ${formatQty(qty, product.base)}` })
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Add to restock list"
      description={product ? productLabel(product) : 'Any product, with or without a suggestion'}
      footer={
        product ? (
          <Button block size="xl" onClick={confirm}>
            Add {formatQty(qty, product.base)}
          </Button>
        ) : undefined
      }
    >
      {!product || !rec ? (
        <>
          <SearchField value={query} onChange={setQuery} placeholder="Search products" label="Search products" />
          <ul className="mt-2 divide-y divide-line-subtle">
            {available.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => pick(p)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-ink-50">
                  <span>
                    <span className="block text-label-md font-medium text-fg">{productLabel(p)}</span>
                    <span className="tabular block text-body-sm text-fg-2">{formatQty(p.stock, p.base)} in stock</span>
                  </span>
                  <Plus size={20} className="text-link" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-label-sm font-medium text-fg">How many {product.base.plural}?</span>
            <Stepper value={qty} onChange={setQty} min={1} label={`Quantity to buy in ${product.base.plural}`} />
          </div>
          {formatPackBreakdown(qty, product.base, product.pack) && (
            <p className="tabular mt-2 text-body-sm text-fg-2">= {formatPackBreakdown(qty, product.base, product.pack)}</p>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-y-1 rounded-md bg-sunken px-4 py-3 text-body-md">
            <dt className="text-fg-2">In stock</dt>
            <dd className="tabular text-right text-fg">{formatQty(product.stock, product.base)}</dd>
            {packNote(product) && (
              <>
                <dt className="text-fg-2">Pack size</dt>
                <dd className="tabular text-right text-fg">{packNote(product)}</dd>
              </>
            )}
            <dt className="text-fg-2">Estimated cost</dt>
            <dd className="tabular text-right text-fg">{formatNaira(qty * product.cost)}</dd>
          </dl>
          <p className="mt-3 text-body-sm text-fg-2">
            {rec.health === 'count-required'
              ? 'No suggestion until this product is counted: its recorded balance is negative or unreconciled.'
              : rec.suggestedBase > 0
              ? `Suggested from your sales: ${formatQty(rec.suggestedBase, product.base)}. You can change it.`
              : rec.hasEstimate
                ? 'You have enough stock for now, so there is no suggestion. Add any amount you want.'
                : `No suggestion yet: only ${rec.historyDays} days of sales recorded. Choose the amount yourself.`}
          </p>
          {!initialProductId && (
            <Button variant="tertiary" size="md" className="mt-2 -ml-3" onClick={() => setProductId(null)}>
              Choose a different product
            </Button>
          )}
        </div>
      )}
    </Sheet>
  )
}
