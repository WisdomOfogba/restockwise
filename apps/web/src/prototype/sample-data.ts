/**
 * PROTOTYPE SAMPLE DATA — ILLUSTRATIVE ONLY.
 *
 * Products, prices, quantities, sales and the shop are invented for design validation.
 * Brand names identify typical products a Lagos provisions store sells; they imply no
 * partnership, endorsement or real pricing. Nothing here is a real customer or result.
 */
import type { UnitDef } from '@/lib/format'

export type CategoryId = 'noodles' | 'milk' | 'grains' | 'oil' | 'household' | 'drinks' | 'fresh'

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'noodles', label: 'Noodles & pasta' },
  { id: 'milk', label: 'Milk & beverages' },
  { id: 'grains', label: 'Rice, sugar & grains' },
  { id: 'oil', label: 'Oil & seasoning' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'household', label: 'Household' },
  { id: 'fresh', label: 'Fresh' },
]

export interface Product {
  id: string
  name: string
  size: string
  category: CategoryId
  base: UnitDef
  /** Purchase/packaging unit, e.g. carton of 40 packs. */
  pack?: { unit: UnitDef; factor: number }
  /** Selling price per base unit, in kobo. */
  price: number
  /** Sample cost price per base unit, in kobo (used for restock list estimates). */
  cost: number
  /** Current stock in base units. */
  stock: number
  /** Simulated sales history: average units sold per in-stock day. */
  avgDaily: number
  /** Simulated days of recorded history (drives data sufficiency / confidence). */
  historyDays: number
  /** Manual low-stock threshold, used when history is insufficient. */
  threshold?: number
  favourite?: boolean
}

const u = (singular: string, plural: string): UnitDef => ({ singular, plural })
const PACK = u('pack', 'packs')
const CARTON = u('carton', 'cartons')
const BOTTLE = u('bottle', 'bottles')
const TIN = u('tin', 'tins')
const POUCH = u('pouch', 'pouches')
const N = (naira: number) => Math.round(naira * 100)

export const SAMPLE_PRODUCTS: Product[] = [
  { id: 'indomie-chicken-70', name: 'Indomie Chicken', size: '70g', category: 'noodles', base: PACK, pack: { unit: CARTON, factor: 40 }, price: N(300), cost: N(262), stock: 40, avgDaily: 18, historyDays: 28, favourite: true },
  { id: 'indomie-onion-120', name: 'Indomie Onion Chicken', size: '120g', category: 'noodles', base: PACK, pack: { unit: CARTON, factor: 40 }, price: N(500), cost: N(437), stock: 64, avgDaily: 7, historyDays: 28, favourite: true },
  { id: 'gp-spaghetti-500', name: 'Golden Penny Spaghetti', size: '500g', category: 'noodles', base: PACK, pack: { unit: CARTON, factor: 20 }, price: N(1200), cost: N(1060), stock: 22, avgDaily: 4, historyDays: 28, favourite: true },
  { id: 'peak-evap-160', name: 'Peak Evaporated Milk', size: '160g', category: 'milk', base: TIN, pack: { unit: CARTON, factor: 48 }, price: N(650), cost: N(570), stock: 6, avgDaily: 5, historyDays: 28, favourite: true },
  { id: 'peak-powder-400', name: 'Peak Powdered Milk', size: '400g', category: 'milk', base: POUCH, pack: { unit: CARTON, factor: 24 }, price: N(4800), cost: N(4300), stock: 18, avgDaily: 1.5, historyDays: 28 },
  { id: 'milo-400', name: 'Milo Refill', size: '400g', category: 'milk', base: POUCH, pack: { unit: CARTON, factor: 24 }, price: N(4200), cost: N(3750), stock: 22, avgDaily: 1.8, historyDays: 21, favourite: true },
  { id: 'milo-20', name: 'Milo Sachet', size: '20g', category: 'milk', base: u('sachet', 'sachets'), pack: { unit: PACK, factor: 25 }, price: N(150), cost: N(124), stock: 0, avgDaily: 12, historyDays: 28, favourite: true },
  { id: 'golden-morn-500', name: 'Golden Morn', size: '500g', category: 'milk', base: PACK, pack: { unit: CARTON, factor: 12 }, price: N(3600), cost: N(3200), stock: 7, avgDaily: 0.5, historyDays: 28 },
  { id: 'dangote-sugar-500', name: 'Dangote Sugar', size: '500g', category: 'grains', base: PACK, pack: { unit: u('bale', 'bales'), factor: 20 }, price: N(1100), cost: N(960), stock: 31, avgDaily: 3, historyDays: 28, favourite: true },
  { id: 'rice-local-kg', name: 'Local Rice (parboiled)', size: 'loose', category: 'grains', base: u('kg', 'kg'), pack: { unit: u('50kg bag', '50kg bags'), factor: 50 }, price: N(1800), cost: N(1560), stock: 38, avgDaily: 6, historyDays: 14 },
  { id: 'royal-stallion-5kg', name: 'Royal Stallion Rice', size: '5kg bag', category: 'grains', base: u('bag', 'bags'), price: N(13500), cost: N(12300), stock: 4, avgDaily: 0.6, historyDays: 28 },
  { id: 'kings-oil-1l', name: 'Kings Vegetable Oil', size: '1 litre', category: 'oil', base: BOTTLE, pack: { unit: CARTON, factor: 12 }, price: N(3400), cost: N(3000), stock: 5, avgDaily: 2, historyDays: 28, favourite: true },
  { id: 'power-oil-75cl', name: 'Power Oil', size: '75cl', category: 'oil', base: BOTTLE, pack: { unit: CARTON, factor: 12 }, price: N(2600), cost: N(2300), stock: 14, avgDaily: 1.2, historyDays: 5, threshold: 4 },
  { id: 'maggi-star', name: 'Maggi Star Cube', size: '4g', category: 'oil', base: u('cube', 'cubes'), pack: { unit: PACK, factor: 100 }, price: N(50), cost: N(40), stock: 340, avgDaily: 45, historyDays: 28 },
  { id: 'coke-50cl', name: 'Coca-Cola', size: '50cl', category: 'drinks', base: BOTTLE, pack: { unit: PACK, factor: 12 }, price: N(450), cost: N(390), stock: 30, avgDaily: 10, historyDays: 28, favourite: true },
  { id: 'eva-water-75cl', name: 'Eva Water', size: '75cl', category: 'drinks', base: BOTTLE, pack: { unit: PACK, factor: 12 }, price: N(300), cost: N(250), stock: 46, avgDaily: 8, historyDays: 28 },
  { id: 'ariel-900', name: 'Ariel Detergent', size: '900g', category: 'household', base: PACK, pack: { unit: CARTON, factor: 12 }, price: N(3200), cost: N(2850), stock: 9, avgDaily: 0.9, historyDays: 28 },
  { id: 'sunlight-400', name: 'Sunlight Detergent', size: '400g', category: 'household', base: PACK, pack: { unit: CARTON, factor: 24 }, price: N(1300), cost: N(1150), stock: 3, avgDaily: 1.1, historyDays: 4, threshold: 4 },
  { id: 'eggs', name: 'Eggs', size: 'per piece', category: 'fresh', base: u('piece', 'pieces'), pack: { unit: u('crate', 'crates'), factor: 30 }, price: N(250), cost: N(215), stock: 60, avgDaily: 20, historyDays: 28, favourite: true },
]

export const SAMPLE_SHOP = {
  name: 'Adaeze Provisions',
  owner: 'Adaeze Okafor',
  area: 'Surulere, Lagos',
  phone: '+234 803 000 0000',
  type: 'Provisions store',
}

/** Closing sales totals (kobo) for the 6 previous days, oldest first. Illustrative. */
export const SAMPLE_PREVIOUS_DAYS: number[] = [N(38_400), N(41_250), N(35_900), N(44_100), N(39_800), N(47_300)]

export type PaymentMethod = 'cash' | 'transfer' | 'pos'

export interface SaleLine {
  productId: string
  qty: number
  unitPrice: number
}

export interface Sale {
  id: string
  at: number
  lines: SaleLine[]
  total: number
  payment: PaymentMethod
  voided?: boolean
}

/** Deterministic PRNG so the seeded day looks the same on every reset. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Generates a plausible set of today's sales up to `now`. Stock levels above already reflect them. */
export function seedTodaySales(now: number): Sale[] {
  const rand = mulberry32(20261205)
  const start = new Date(now)
  start.setHours(7, 30, 0, 0)
  let from = start.getTime()
  if (now - from < 2 * 60 * 60 * 1000) from = Math.max(now - 2 * 60 * 60 * 1000, new Date(now).setHours(0, 0, 0, 0))
  const sellable = SAMPLE_PRODUCTS.filter((p) => p.stock > 0 || p.avgDaily > 5)
  const weights = sellable.map((p) => p.avgDaily * (p.favourite ? 1.5 : 1))
  const totalWeight = weights.reduce((a, b) => a + b, 0)
  const pick = () => {
    let r = rand() * totalWeight
    for (let i = 0; i < sellable.length; i++) {
      r -= weights[i]!
      if (r <= 0) return sellable[i]!
    }
    return sellable[0]!
  }
  const count = 23
  const sales: Sale[] = []
  for (let i = 0; i < count; i++) {
    const at = Math.round(from + ((now - from - 5 * 60_000) * (i + rand() * 0.8)) / count)
    const lineCount = rand() < 0.65 ? 1 : rand() < 0.7 ? 2 : 3
    const lines: SaleLine[] = []
    for (let j = 0; j < lineCount; j++) {
      const p = pick()
      if (lines.some((l) => l.productId === p.id)) continue
      const qty = p.price < N(200) ? 2 + Math.floor(rand() * 4) : 1 + Math.floor(rand() * 2)
      lines.push({ productId: p.id, qty, unitPrice: p.price })
    }
    const total = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0)
    const r = rand()
    sales.push({
      id: `seed-${i}`,
      at,
      lines,
      total,
      payment: r < 0.55 ? 'cash' : r < 0.9 ? 'transfer' : 'pos',
    })
  }
  return sales.sort((a, b) => b.at - a.at)
}
