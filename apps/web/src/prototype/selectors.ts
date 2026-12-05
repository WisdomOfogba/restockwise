'use client'

import { useMemo } from 'react'
import { isSameDay } from '@/lib/format'
import { byUrgency, needsRestock, recommend, type Recommendation } from './restock'
import type { Product } from './sample-data'
import { usePrototype } from './store'

export function useProducts() {
  return usePrototype((s) => s.products)
}

/** Recommendations for every product, aware of open stock discrepancies. */
export function useRecommendations() {
  const products = useProducts()
  const discrepancies = usePrototype((s) => s.discrepancies)
  return useMemo(() => {
    const open = new Set(discrepancies.filter((d) => !d.resolvedAt).map((d) => d.productId))
    const map = new Map<string, Recommendation>()
    for (const p of products) map.set(p.id, recommend(p, { openDiscrepancy: open.has(p.id) }))
    return map
  }, [products, discrepancies])
}

export const ATTENTION_HEALTH = ['count-required', 'out', 'low', 'learning-low'] as const
export function needsAttention(r: Recommendation) {
  return (ATTENTION_HEALTH as readonly string[]).includes(r.health)
}

export function useRestockNeeds() {
  const products = useProducts()
  const recs = useRecommendations()
  return useMemo(
    () =>
      [...recs.values()]
        .filter(needsRestock)
        .sort(byUrgency)
        .map((r) => ({ rec: r, product: products.find((p) => p.id === r.productId)! })),
    [recs, products],
  )
}

export function useTodaySales() {
  const sales = usePrototype((s) => s.sales)
  return useMemo(() => {
    const now = Date.now()
    const today = sales.filter((s) => isSameDay(s.at, now) && !s.voided)
    const total = today.reduce((n, s) => n + s.total, 0)
    const items = today.reduce((n, s) => n + s.lines.reduce((m, l) => m + l.qty, 0), 0)
    return { sales: today, total, count: today.length, items }
  }, [sales])
}

export function productLabel(p: Product) {
  return `${p.name} ${p.size}`
}

/**
 * Packaging note shown next to a unit quantity, only when the product has known pack data:
 * "1 carton = 48 tins". Packaging is never invented and quantities are never auto-rounded to it.
 */
export function packNote(p: Product): string | null {
  return p.pack ? `1 ${p.pack.unit.singular} = ${p.pack.factor} ${p.base.plural}` : null
}

/** Open negative-stock discrepancies, newest first. */
export function useOpenDiscrepancies() {
  const discrepancies = usePrototype((s) => s.discrepancies)
  return useMemo(() => discrepancies.filter((d) => !d.resolvedAt), [discrepancies])
}
