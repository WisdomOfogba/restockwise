/**
 * Number, money, unit and date formatting.
 * Rules: docs/DESIGN_SYSTEM.md §4.4. In the production app this moves to packages/shared.
 */

const groupFormatter = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 })
const groupFormatter2 = new Intl.NumberFormat('en-NG', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Money is stored as integer kobo. ₦ prefix, no space, separators, no decimals unless kobo matter. */
export function formatNaira(kobo: number): string {
  const negative = kobo < 0
  const abs = Math.abs(kobo)
  const naira = abs / 100
  const body = abs % 100 === 0 ? groupFormatter.format(naira) : groupFormatter2.format(naira)
  return `${negative ? '−' : ''}₦${body}`
}

/** Compact money for summaries only: ₦1.25m, ₦840k. */
export function formatNairaCompact(kobo: number): string {
  const naira = Math.abs(kobo) / 100
  const sign = kobo < 0 ? '−' : ''
  if (naira >= 1_000_000) return `${sign}₦${trim(naira / 1_000_000)}m`
  if (naira >= 10_000) return `${sign}₦${trim(naira / 1_000)}k`
  return `${sign}₦${groupFormatter.format(naira)}`
}

function trim(n: number): string {
  return n.toFixed(n >= 100 ? 0 : n >= 10 ? 1 : 2).replace(/\.?0+$/, '')
}

export function formatNumber(n: number): string {
  return groupFormatter.format(n)
}

export interface UnitDef {
  singular: string
  plural: string
}

export function unitLabel(unit: UnitDef, qty: number): string {
  return Math.abs(qty) === 1 ? unit.singular : unit.plural
}

/** "52 packs" */
export function formatQty(qty: number, unit: UnitDef): string {
  const n = qty < 0 ? `−${formatNumber(-qty)}` : formatNumber(qty)
  return `${n} ${unitLabel(unit, qty)}`
}

/** "1 carton + 12 packs" — only when a pack unit exists and qty ≥ one pack. */
export function formatPackBreakdown(
  qty: number,
  base: UnitDef,
  pack?: { unit: UnitDef; factor: number },
): string | null {
  if (!pack || qty < pack.factor || qty <= 0) return null
  const packs = Math.floor(qty / pack.factor)
  const rest = qty % pack.factor
  const packPart = formatQty(packs, pack.unit)
  return rest === 0 ? packPart : `${packPart} + ${formatQty(rest, base)}`
}

/** Hedged day estimate: "about 2 days", "less than a day". */
export function formatDaysLeft(days: number): string {
  if (!Number.isFinite(days)) return 'Not selling'
  if (days < 1) return 'less than a day left'
  const rounded = Math.round(days)
  return `about ${rounded} ${rounded === 1 ? 'day' : 'days'} left`
}

const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
const dayFormatter = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const weekdayShort = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })

export function formatTime(ts: number): string {
  return timeFormatter.format(ts)
}

/** "Thu 5 Dec" */
export function formatDay(ts: number): string {
  return dayFormatter.format(ts).replace(',', '')
}

export function formatWeekday(ts: number): string {
  return weekdayShort.format(ts)
}

export function isSameDay(a: number, b: number): boolean {
  const da = new Date(a)
  const db = new Date(b)
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate()
}

export function relativeTime(ts: number, now = Date.now()): string {
  const diff = Math.max(0, now - ts)
  const min = Math.round(diff / 60_000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  if (isSameDay(ts, now)) return `today at ${formatTime(ts)}`
  return `${formatDay(ts)} at ${formatTime(ts)}`
}
