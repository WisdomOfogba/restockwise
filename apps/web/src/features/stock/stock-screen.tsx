'use client'

import { ChevronRight, PackagePlus, SearchX } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { StockStatus } from '@/components/inventory/stock-status'
import { Button } from '@/components/ui/button'
import { FilterChips } from '@/components/ui/chips'
import { EmptyState } from '@/components/ui/empty-state'
import { SearchField } from '@/components/ui/search-field'
import { PageTitle, SampleDataNote } from '@/components/ui/section'
import { cn } from '@/lib/cn'
import { useMediaQuery } from '@/lib/use-media-query'
import { formatQty } from '@/lib/format'
import { byUrgency } from '@/prototype/restock'
import { CATEGORIES, type CategoryId } from '@/prototype/sample-data'
import { needsAttention, productLabel, useProducts, useRecommendations } from '@/prototype/selectors'
import { ProductDetail } from './product-detail'
import { ReceiveSheet } from './stock-sheets'

type Filter = 'all' | 'attention' | CategoryId

export function StockScreen() {
  const products = useProducts()
  const recs = useRecommendations()
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const initialFilter: Filter = ['out', 'low', 'attention'].includes(params.get('filter') ?? '') ? 'attention' : 'all'
  const [filter, setFilter] = useState<Filter>(initialFilter)
  const [query, setQuery] = useState('')
  const [receiveOpen, setReceiveOpen] = useState(params.get('receive') === '1')
  const selectedId = params.get('p')
  // The detail renders in exactly one place: the side pane on desktop, full view on phones.
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const selected = products.find((p) => p.id === selectedId) ?? null

  const attentionCount = useMemo(
    () => [...recs.values()].filter(needsAttention).length,
    [recs],
  )

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    let items = products.filter((p) => !q || productLabel(p).toLowerCase().includes(q))
    if (filter === 'attention') {
      items = items.filter((p) => needsAttention(recs.get(p.id)!))
      items.sort((a, b) => byUrgency(recs.get(a.id)!, recs.get(b.id)!))
    } else if (filter !== 'all') {
      items = items.filter((p) => p.category === filter)
    }
    if (filter !== 'attention') items = [...items].sort((a, b) => a.name.localeCompare(b.name))
    return items
  }, [products, recs, query, filter])

  const open = (id: string) => router.push(`${pathname}?p=${id}`, { scroll: false })
  const close = () => router.replace(pathname, { scroll: false })

  const options = [
    { value: 'all' as Filter, label: 'All', count: products.length },
    { value: 'attention' as Filter, label: 'Needs attention', count: attentionCount },
    ...CATEGORIES.map((c) => ({ value: c.id as Filter, label: c.label })),
  ]

  return (
    <div className="lg:flex lg:h-dvh">
      <div className={cn('min-w-0 flex-1 lg:overflow-y-auto', selected && 'max-lg:hidden')}>
        <div className="mx-auto max-w-xl px-4 pt-4 pb-6 md:max-w-3xl lg:px-8 lg:pt-8">
          <PageTitle
            title="Stock"
            subtitle={`${products.length} products`}
            action={
              <Button size="md" variant="secondary" icon={<PackagePlus size={18} aria-hidden />} onClick={() => setReceiveOpen(true)}>
                Receive
              </Button>
            }
          />
          <SearchField className="mt-4" value={query} onChange={setQuery} placeholder="Search products" label="Search products" />
          <FilterChips className="mt-3" value={filter} onChange={setFilter} options={options} label="Filter products" />

          {list.length === 0 ? (
            <EmptyState icon={SearchX} title={query ? `No products match “${query}”` : 'Nothing here'}>
              {query ? 'Check the spelling or clear the search.' : 'No products need attention in this view.'}
            </EmptyState>
          ) : (
            <ul className="mt-3 divide-y divide-line-subtle overflow-hidden rounded-lg border border-line bg-surface" aria-label="Products">
              {list.map((p) => {
                const rec = recs.get(p.id)!
                const active = p.id === selectedId
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => open(p.id)}
                      aria-current={active ? 'true' : undefined}
                      className={cn('flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-ink-50', active && 'bg-selected hover:bg-selected')}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block text-label-md font-semibold text-fg">
                          {p.name} <span className="font-normal text-fg-2">{p.size}</span>
                        </span>
                        <StockStatus rec={rec} product={p} />
                      </span>
                      <span
                        className={cn(
                          'tabular shrink-0 text-right text-label-md font-semibold',
                          p.stock <= 0 ? 'text-critical' : 'text-fg',
                        )}
                      >
                        {formatQty(p.stock, p.base)}
                      </span>
                      <ChevronRight size={20} className="shrink-0 text-fg-3" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <SampleDataNote className="mt-4" />
        </div>
      </div>

      {/* Desktop detail pane */}
      <aside
        className="hidden w-[420px] shrink-0 border-l border-line lg:block"
        aria-label="Product details"
      >
        {selected && isDesktop ? (
          <ProductDetail key={selected.id} product={selected} onClose={close} variant="pane" />
        ) : (
          <div className="flex h-full items-center justify-center bg-surface px-8 text-center">
            <p className="text-body-md text-fg-2">Select a product to see its stock, sales rate and restock suggestion.</p>
          </div>
        )}
      </aside>

      {/* Phone / tablet detail view */}
      {selected && !isDesktop && (
        <div className="lg:hidden">
          <ProductDetail key={selected.id} product={selected} onClose={close} variant="overlay" />
        </div>
      )}

      <ReceiveSheet product={null} open={receiveOpen} onClose={() => setReceiveOpen(false)} />
    </div>
  )
}
