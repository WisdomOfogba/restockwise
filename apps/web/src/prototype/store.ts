'use client'

/**
 * PROTOTYPE STORE — simulation only.
 *
 * Persists to localStorage so a refresh keeps the demo state. This is NOT the production
 * offline architecture (Dexie/IndexedDB ledger + outbox + idempotent server sync, see
 * docs/TECHNICAL_ARCHITECTURE.md §9). "Sync" here is a timer that flips operation states;
 * no data leaves the browser.
 */
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { SAMPLE_PRODUCTS, SAMPLE_SHOP, seedTodaySales, type PaymentMethod, type Product, type Sale } from './sample-data'

export type MovementType = 'sale' | 'restock' | 'adjustment' | 'void'
export type AdjustReason = 'damaged' | 'expired' | 'lost' | 'personal' | 'correction-up' | 'correction-down' | 'found'

export interface Movement {
  id: string
  productId: string
  type: MovementType
  qty: number // signed, base units
  reason?: AdjustReason
  at: number
  opId: string
}

export type OpStatus = 'pending' | 'syncing' | 'synced' | 'failed'

export interface Operation {
  id: string
  kind: 'sale' | 'adjustment' | 'restock' | 'void'
  label: string
  at: number
  status: OpStatus
  attempts: number
}

export interface RestockItem {
  productId: string
  /** Quantity in individual (base) units. Never auto-rounded to packs. */
  qty: number
  bought: boolean
  addedAt: number
  boughtAt?: number
  fromSuggestion: boolean
}

/** A sale took stock below zero. Stays open until the product is counted (FR-INV-07). */
export interface Discrepancy {
  id: string
  productId: string
  saleId: string
  stockBefore: number
  qtySold: number
  stockAfter: number
  at: number
  resolvedAt?: number
  resolution?: 'counted' | 'sale-reversed'
}

/** A basket line that would take stock below zero. */
export interface Shortage {
  productId: string
  stock: number
  qty: number
  after: number
}

export interface BasketLine {
  productId: string
  qty: number
}

interface PrototypeState {
  version: number
  seededAt: number
  shop: typeof SAMPLE_SHOP
  products: Product[]
  sales: Sale[]
  movements: Movement[]
  ops: Operation[]
  restockList: RestockItem[]
  discrepancies: Discrepancy[]
  basket: BasketLine[]
  payment: PaymentMethod
  network: 'online' | 'offline'
  simulateFailure: boolean
  lastSyncedAt: number

  addToBasket: (productId: string, qty?: number) => void
  setBasketQty: (productId: string, qty: number) => void
  clearBasket: () => void
  setPayment: (m: PaymentMethod) => void
  /** Lines whose sale would take stock below zero. */
  shortages: () => Shortage[]
  /**
   * Records the basket. If any line would take stock below zero, nothing is recorded unless
   * `allowNegative` is true (the user confirmed). Stock is never clamped to zero.
   */
  recordSale: (opts?: { allowNegative?: boolean }) => Sale | null
  /** Sets stock to a counted quantity and resolves open discrepancies for the product. */
  countStock: (productId: string, counted: number) => void
  voidSale: (saleId: string) => void
  adjustStock: (productId: string, delta: number, reason: AdjustReason) => void
  receiveStock: (productId: string, qtyBase: number) => void
  addToRestockList: (productId: string, qty: number, fromSuggestion: boolean) => void
  setRestockQty: (productId: string, qty: number) => void
  removeFromRestockList: (productId: string) => void
  markBought: (productId: string, qtyBase: number) => void
  undoBought: (productId: string) => void
  clearBought: () => void
  setNetwork: (n: 'online' | 'offline') => void
  setSimulateFailure: (v: boolean) => void
  beginSync: () => string[]
  completeSync: (ids: string[]) => void
  retryFailed: () => void
  reset: () => void
}

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`

function seed() {
  const now = Date.now()
  return {
    version: 2,
    seededAt: now,
    shop: SAMPLE_SHOP,
    products: SAMPLE_PRODUCTS.map((p) => ({ ...p })),
    sales: seedTodaySales(now),
    movements: [] as Movement[],
    ops: [] as Operation[],
    restockList: [] as RestockItem[],
    discrepancies: [] as Discrepancy[],
    basket: [] as BasketLine[],
    payment: 'cash' as PaymentMethod,
    network: 'online' as const,
    simulateFailure: false,
    lastSyncedAt: now - 4 * 60_000,
  }
}

function productName(products: Product[], id: string) {
  const p = products.find((x) => x.id === id)
  return p ? `${p.name} ${p.size}` : 'Product'
}

export const usePrototype = create<PrototypeState>()(
  persist(
    (set, get) => ({
      ...seed(),

      addToBasket: (productId, qty = 1) =>
        set((s) => {
          const existing = s.basket.find((l) => l.productId === productId)
          const basket = existing
            ? s.basket.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l))
            : [...s.basket, { productId, qty }]
          return { basket }
        }),

      setBasketQty: (productId, qty) =>
        set((s) => ({
          basket:
            qty <= 0
              ? s.basket.filter((l) => l.productId !== productId)
              : s.basket.some((l) => l.productId === productId)
                ? s.basket.map((l) => (l.productId === productId ? { ...l, qty } : l))
                : [...s.basket, { productId, qty }],
        })),

      clearBasket: () => set({ basket: [] }),
      setPayment: (payment) => set({ payment }),

      shortages: () => {
        const s = get()
        return s.basket.flatMap((l) => {
          const p = s.products.find((x) => x.id === l.productId)
          if (!p || p.stock - l.qty >= 0) return []
          return [{ productId: p.id, stock: p.stock, qty: l.qty, after: p.stock - l.qty }]
        })
      },

      recordSale: (opts) => {
        const s = get()
        if (s.basket.length === 0) return null
        const shortages = get().shortages()
        if (shortages.length > 0 && !opts?.allowNegative) return null
        const now = Date.now()
        const opId = uid()
        const lines = s.basket.map((l) => {
          const p = s.products.find((x) => x.id === l.productId)!
          return { productId: l.productId, qty: l.qty, unitPrice: p.price }
        })
        const sale: Sale = {
          id: opId,
          at: now,
          lines,
          total: lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0),
          payment: s.payment,
        }
        const itemCount = lines.reduce((n, l) => n + l.qty, 0)
        set({
          sales: [sale, ...s.sales],
          products: s.products.map((p) => {
            const line = lines.find((l) => l.productId === p.id)
            return line ? { ...p, stock: p.stock - line.qty } : p
          }),
          movements: [
            ...lines.map((l) => ({ id: uid(), productId: l.productId, type: 'sale' as const, qty: -l.qty, at: now, opId })),
            ...s.movements,
          ],
          ops: [
            { id: opId, kind: 'sale', label: `Sale · ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`, at: now, status: 'pending', attempts: 0 },
            ...s.ops,
          ],
          discrepancies: [
            ...shortages.map((sh) => ({
              id: uid(),
              productId: sh.productId,
              saleId: opId,
              stockBefore: sh.stock,
              qtySold: sh.qty,
              stockAfter: sh.after,
              at: now,
            })),
            ...s.discrepancies,
          ],
          basket: [],
        })
        return sale
      },

      voidSale: (saleId) => {
        const s = get()
        const sale = s.sales.find((x) => x.id === saleId)
        if (!sale || sale.voided) return
        const now = Date.now()
        const opId = uid()
        set({
          sales: s.sales.map((x) => (x.id === saleId ? { ...x, voided: true } : x)),
          products: s.products.map((p) => {
            const line = sale.lines.find((l) => l.productId === p.id)
            return line ? { ...p, stock: p.stock + line.qty } : p
          }),
          movements: [
            ...sale.lines.map((l) => ({ id: uid(), productId: l.productId, type: 'void' as const, qty: l.qty, at: now, opId })),
            ...s.movements,
          ],
          ops: [{ id: opId, kind: 'void', label: 'Sale reversed', at: now, status: 'pending', attempts: 0 }, ...s.ops],
          discrepancies: s.discrepancies.map((d) =>
            d.saleId === saleId && !d.resolvedAt ? { ...d, resolvedAt: now, resolution: 'sale-reversed' as const } : d,
          ),
        })
      },

      countStock: (productId, counted) => {
        const s = get()
        const p = s.products.find((x) => x.id === productId)
        if (!p) return
        const delta = counted - p.stock
        if (delta !== 0) get().adjustStock(productId, delta, delta > 0 ? 'correction-up' : 'correction-down')
        const now = Date.now()
        set((st) => ({
          discrepancies: st.discrepancies.map((d) =>
            d.productId === productId && !d.resolvedAt ? { ...d, resolvedAt: now, resolution: 'counted' as const } : d,
          ),
        }))
      },

      adjustStock: (productId, delta, reason) => {
        if (delta === 0) return
        const s = get()
        const now = Date.now()
        const opId = uid()
        const before = s.products.find((p) => p.id === productId)?.stock ?? 0
        // Any non-sale change that leaves stock below zero is flagged too; never clamped.
        const flag = before + delta < 0 && before + delta < before
        set({
          discrepancies: flag
            ? [{ id: uid(), productId, saleId: opId, stockBefore: before, qtySold: 0, stockAfter: before + delta, at: now }, ...s.discrepancies]
            : s.discrepancies,
          products: s.products.map((p) => (p.id === productId ? { ...p, stock: p.stock + delta } : p)),
          movements: [{ id: uid(), productId, type: 'adjustment', qty: delta, reason, at: now, opId }, ...s.movements],
          ops: [
            { id: opId, kind: 'adjustment', label: `Adjustment · ${productName(s.products, productId)}`, at: now, status: 'pending', attempts: 0 },
            ...s.ops,
          ],
        })
      },

      receiveStock: (productId, qtyBase) => {
        if (qtyBase <= 0) return
        const s = get()
        const now = Date.now()
        const opId = uid()
        set({
          products: s.products.map((p) => (p.id === productId ? { ...p, stock: p.stock + qtyBase } : p)),
          movements: [{ id: uid(), productId, type: 'restock', qty: qtyBase, at: now, opId }, ...s.movements],
          ops: [
            { id: opId, kind: 'restock', label: `Stock received · ${productName(s.products, productId)}`, at: now, status: 'pending', attempts: 0 },
            ...s.ops,
          ],
        })
      },

      addToRestockList: (productId, qty, fromSuggestion) =>
        set((s) => {
          const existing = s.restockList.find((i) => i.productId === productId && !i.bought)
          if (existing) {
            return { restockList: s.restockList.map((i) => (i === existing ? { ...i, qty: Math.max(i.qty, qty) } : i)) }
          }
          return {
            restockList: [
              { productId, qty: Math.max(1, qty), bought: false, addedAt: Date.now(), fromSuggestion },
              ...s.restockList.filter((i) => !(i.productId === productId && i.bought)),
            ],
          }
        }),

      setRestockQty: (productId, qty) =>
        set((s) => ({
          restockList: s.restockList.map((i) => (i.productId === productId && !i.bought ? { ...i, qty: Math.max(1, qty) } : i)),
        })),

      removeFromRestockList: (productId) =>
        set((s) => ({ restockList: s.restockList.filter((i) => !(i.productId === productId && !i.bought)) })),

      markBought: (productId, qtyBase) => {
        get().receiveStock(productId, qtyBase)
        set((s) => ({
          restockList: s.restockList.map((i) =>
            i.productId === productId && !i.bought ? { ...i, bought: true, boughtAt: Date.now() } : i,
          ),
        }))
      },

      undoBought: (productId) => {
        const s = get()
        const item = s.restockList.find((i) => i.productId === productId && i.bought)
        if (!item) return
        const lastReceipt = s.movements.find((m) => m.productId === productId && m.type === 'restock')
        if (lastReceipt) get().adjustStock(productId, -lastReceipt.qty, 'correction-down')
        set((st) => ({
          restockList: st.restockList.map((i) => (i === item ? { ...i, bought: false, boughtAt: undefined } : i)),
        }))
      },

      clearBought: () => set((s) => ({ restockList: s.restockList.filter((i) => !i.bought) })),

      setNetwork: (network) => set({ network }),
      setSimulateFailure: (simulateFailure) => set({ simulateFailure }),

      beginSync: () => {
        const s = get()
        const ids = s.ops.filter((o) => o.status === 'pending').map((o) => o.id)
        if (ids.length === 0) return []
        set({ ops: s.ops.map((o) => (ids.includes(o.id) ? { ...o, status: 'syncing', attempts: o.attempts + 1 } : o)) })
        return ids
      },

      completeSync: (ids) => {
        const s = get()
        if (s.network === 'offline') {
          set({ ops: s.ops.map((o) => (ids.includes(o.id) && o.status === 'syncing' ? { ...o, status: 'pending' } : o)) })
          return
        }
        const failed = s.simulateFailure
        set({
          ops: s.ops.map((o) => (ids.includes(o.id) && o.status === 'syncing' ? { ...o, status: failed ? 'failed' : 'synced' } : o)),
          lastSyncedAt: failed ? s.lastSyncedAt : Date.now(),
        })
      },

      retryFailed: () => set((s) => ({ ops: s.ops.map((o) => (o.status === 'failed' ? { ...o, status: 'pending' } : o)) })),

      reset: () => set(seed()),
    }),
    {
      name: 'restockwise-prototype-v1',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      // v1 stored restock list quantities in pack units; v2 stores individual units.
      migrate: (persisted, fromVersion) => {
        const st = persisted as Partial<PrototypeState>
        if (fromVersion < 2) {
          const products = st.products ?? SAMPLE_PRODUCTS
          st.restockList = (st.restockList ?? []).map((i) => ({
            ...i,
            qty: i.qty * (products.find((p) => p.id === i.productId)?.pack?.factor ?? 1),
          }))
          st.discrepancies = []
          st.version = 2
        }
        return st as PrototypeState
      },
      partialize: (s) => ({
        version: s.version,
        seededAt: s.seededAt,
        shop: s.shop,
        products: s.products,
        sales: s.sales,
        movements: s.movements,
        ops: s.ops.slice(0, 200),
        restockList: s.restockList,
        discrepancies: s.discrepancies,
        basket: s.basket,
        payment: s.payment,
        network: s.network,
        simulateFailure: s.simulateFailure,
        lastSyncedAt: s.lastSyncedAt,
      }),
      onRehydrateStorage: () => (state) => {
        // An interrupted "sync" is returned to pending, mirroring the real crash-recovery rule.
        if (state) state.ops = state.ops.map((o) => (o.status === 'syncing' ? { ...o, status: 'pending' } : o))
      },
    },
  ),
)

/** Derived sync summary used by the indicator and Sync details. */
export function syncSummary(ops: Operation[], network: 'online' | 'offline') {
  const pending = ops.filter((o) => o.status === 'pending' || o.status === 'syncing')
  const failed = ops.filter((o) => o.status === 'failed')
  const syncing = ops.some((o) => o.status === 'syncing')
  const oldestPending = pending.reduce<number | null>((min, o) => (min === null || o.at < min ? o.at : min), null)
  let state: 'synced' | 'offline' | 'pending' | 'syncing' | 'failed'
  if (failed.length > 0) state = 'failed'
  else if (syncing) state = 'syncing'
  else if (pending.length > 0) state = 'pending'
  else if (network === 'offline') state = 'offline'
  else state = 'synced'
  return { state, pendingCount: pending.length, failedCount: failed.length, oldestPending }
}
