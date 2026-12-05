/**
 * Prototype restock calculation — a simplified, deterministic version of the engine in
 * docs/PRODUCT_REQUIREMENTS.md §5 (FR-ENG-01…22). In production this becomes
 * packages/restock-engine and runs from real ledger data instead of `avgDaily`.
 */
import type { Product } from './sample-data'

export const ENGINE_PARAMS = {
  leadDays: 1, // typical market trip
  safetyDays: 2,
  reviewDays: 7, // usual days between restocks
  minHistoryDays: 7,
}

/**
 * `count-required`: the balance is negative, or a stock discrepancy is still open. The balance
 * can't be trusted, so no quantity is suggested until the retailer counts the product.
 */
export type StockHealth = 'out' | 'count-required' | 'low' | 'healthy' | 'learning' | 'learning-low'
export type Confidence = 'low' | 'medium' | 'high'

export interface Recommendation {
  productId: string
  health: StockHealth
  /** True when there is enough sales history for a demand-based estimate (FR-ENG-11). */
  hasEstimate: boolean
  ads: number
  daysLeft: number
  reorderPoint: number
  targetStock: number
  /**
   * Suggested quantity in individual (base) units: target stock minus current stock, rounded up
   * to a whole unit only. Never rounded to cartons or other packs. 0 when there is no estimate.
   */
  suggestedBase: number
  confidence: Confidence | null
  historyDays: number
}

export function confidenceFor(historyDays: number): Confidence | null {
  if (historyDays < ENGINE_PARAMS.minHistoryDays) return null
  if (historyDays >= 21) return 'high'
  if (historyDays >= 10) return 'medium'
  return 'low'
}

export function recommend(p: Product, opts?: { openDiscrepancy?: boolean }): Recommendation {
  const { leadDays, safetyDays, reviewDays, minHistoryDays } = ENGINE_PARAMS
  const countRequired = p.stock < 0 || !!opts?.openDiscrepancy
  const hasEstimate = p.historyDays >= minHistoryDays
  const ads = p.avgDaily
  const safety = ads * safetyDays
  const reorderPoint = ads * leadDays + safety
  const targetStock = ads * (leadDays + reviewDays) + safety
  const rawNeed = Math.max(0, targetStock - Math.max(0, p.stock))
  const daysLeft = hasEstimate && !countRequired && ads > 0 ? Math.max(0, p.stock) / ads : Number.POSITIVE_INFINITY

  let health: StockHealth
  if (countRequired) health = 'count-required'
  else if (p.stock === 0) health = 'out'
  else if (!hasEstimate) health = p.threshold !== undefined && p.stock <= p.threshold ? 'learning-low' : 'learning'
  else if (p.stock <= reorderPoint) health = 'low'
  else health = 'healthy'

  return {
    productId: p.id,
    health,
    hasEstimate,
    ads,
    daysLeft,
    reorderPoint,
    targetStock,
    // Never computed from an unreconciled balance: the negative quantity is not added back,
    // and stock is not adjusted to make a number appear.
    suggestedBase: hasEstimate && !countRequired ? Math.ceil(rawNeed) : 0,
    confidence: confidenceFor(p.historyDays),
    historyDays: p.historyDays,
  }
}

/** Flagged for attention: count required, out of stock, low by estimate, or below the manual alert. */
export function needsRestock(r: Recommendation): boolean {
  return r.health === 'out' || r.health === 'count-required' || r.health === 'low' || r.health === 'learning-low'
}

/** Urgency order: out/negative first, then fewest days left. */
export function byUrgency(a: Recommendation, b: Recommendation): number {
  const rank = (r: Recommendation) => (r.health === 'count-required' ? 0 : r.health === 'out' ? 0.5 : r.health === 'low' ? 1 : r.health === 'learning-low' ? 2 : 3)
  const d = rank(a) - rank(b)
  if (d !== 0) return d
  return a.daysLeft - b.daysLeft
}

export function roundAds(ads: number): string {
  return ads >= 10 ? String(Math.round(ads)) : ads >= 1 ? String(Math.round(ads * 10) / 10).replace(/\.0$/, '') : ads.toFixed(1)
}
