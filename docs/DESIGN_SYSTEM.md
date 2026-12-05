# RestockWise — Design System

> Status: **Draft v1.0, proposed for approval** · Last updated: 2026-12-05
>
> This document is the **source of truth for visual tokens** (colour, typography, spacing, radius, elevation, motion, iconography, data visualisation). It refines and supersedes the provisional palette and type choices in [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md), whose principles still apply.
>
> Companion design documents: [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md)
>
> Brand assets (logo, wordmark) are still open (Q-17). This system defines colours and type that a future logo should use, but **does not design a logo**.

---

## 1. Design research

### 1.1 Method and honesty note
The research combined:
- published documentation and design writing from the reference products (sources below);
- general product knowledge of how these interfaces behave;
- **hands-on verification** of the typography candidates. Font files were rendered in a headless browser to confirm Naira-sign (₦, U+20A6) coverage and tabular-figure behaviour.

Moniepoint has an internal design system (Kamona), but its token values are **not public**, so no Moniepoint values were used or inferred. Stripe's official dashboard tokens are not published either; only third-party reconstructions exist, and they were treated as indicative only. **No interface was copied.** Each finding below is a principle, followed by how RestockWise translates it.

### 1.2 Findings

| Reference | What makes it effective | RestockWise translation |
|---|---|---|
| **Shopify Polaris (Admin)** | Separates *index tables* (scan a resource type, click a row to open details, bulk actions only when essential) from *data tables* (static figures). Numbers are right-aligned with a numeric text style. Row actions appear on hover or selection to reduce clutter. Server-side pagination for long lists. | Supplier and admin lists follow the index-table pattern: whole-row click to detail, right-aligned tabular numbers, bulk actions only where workflows need them (verification, price updates), row actions revealed on hover/focus on desktop. |
| **Shopify POS / Square POS** | Checkout is built around a **customisable item grid**: one tap adds an item, tiles can show live stock counts, favourites and categories sit above the grid, and the keypad, library and favourites are separate views. | **Sell** is a favourites/recent product grid where one tap adds one unit, tiles show stock left, and a sticky basket bar records the sale. Search and categories sit above the grid. A common single-item sale takes **2 taps**. |
| **Linear** | Restraint: few theme variables generated in a perceptually uniform colour space (LCH), increased contrast in recent refreshes, high density without noise, and a stated principle of not competing for attention it hasn't earned. | A small, semantic token set. Neutral surfaces with colour reserved for meaning. Contrast is verified numerically, not by eye. Status colour appears only when something needs attention. |
| **Stripe Dashboard** (via third-party analyses) | Financial figures are treated as first-class typography: tabular figures in data, careful weight, a quiet chrome around loud numbers. | One hero figure per screen. Tabular figures for every column of money or quantity. The chrome stays recessive. |
| **Moniepoint** (public app positioning only) | Business banking for Nigerian merchants: trust and clarity for users with varied literacy, operating in cash, transfer and POS. A documented internal design system signals the value of consistency at scale. | Copy and patterns built around cash, transfer and POS. Plain language. No jargon. Consistency through tokens. **No visual borrowing.** |
| **Odoo Inventory** | Replenishment is a report of products whose *forecasted* stock falls below a minimum. The user reviews forecasts and lead times, then orders. Third-party add-ons use **weeks of supply** (velocity-based coverage) rather than fixed minimums. | Restock is a list of products below their reorder point, ranked by **days of stock left** (velocity-based). Each item shows the calculation behind it and a one-tap action. ERP vocabulary (forecasted quantity, horizon days) is translated into shop language ("about 2 days left"). |
| **Android navigation guidance** | The bottom navigation bar holds **3–5 destinations of equal importance** on compact screens. Top-of-screen navigation is less reachable. | Five bottom destinations for the retailer. Primary actions sit at the bottom in thumb reach (see [UX_FLOWS §2](./UX_FLOWS.md#2-retailer-navigation-decision)). |

### 1.3 Patterns deliberately avoided
- Grids of identical KPI cards with up/down arrows and invented percentages (a generic dashboard template).
- AI cues (sparkles, purple gradients, "smart" badges) on recommendations. RestockWise's intelligence is rules-based and explains itself, so its visual language is *calculation*, not *magic*.
- Saturated full-bleed brand headers on every screen. They reduce sunlight readability and compete with numbers.
- Green-on-white "fintech default" styling.

### 1.4 Sources
- Shopify Polaris: [Index table](https://polaris-react.shopify.com/components/tables/index-table), [Data table](https://polaris.shopify.com/components/tables/data-table), [App resource index template](https://shopify.dev/docs/api/app-home/patterns/templates/resource-index)
- Square: [Set up item grid](https://squareup.com/help/article/8334-set-up-item-grid), [Customisable item grid](https://squareup.com/ca/en/the-bottom-line/inside-square/visual-browse), [Square POS redesign](https://squareup.com/us/en/the-bottom-line/inside-square/square-pos-redesign)
- Linear: [How we redesigned the Linear UI](https://linear.app/blog/how-we-redesigned-the-linear-ui), [Behind the latest design refresh](https://linear.app/blog/behind-the-latest-design-refresh)
- Stripe (third-party, indicative only): [Fintech number display notes](https://skill-wiki.github.io/atom/frontend-design/fact-fintech-number-display)
- Moniepoint: [Kamona design system article](https://moniepoint.com/blog/meet-kamona-the-design-system-pulsing-through-teamapts-products), [Business Banking app listing](https://apps.apple.com/us/app/moniepoint/id1661134941)
- Odoo: [Replenishment report](https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/report.html), [Reordering rules](https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html)
- Android: [Layouts and navigation patterns](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns), [Navigation bar](https://developer.android.com/develop/ui/compose/components/navigation-bar)
- Inter: [rsms.me/inter](https://rsms.me/inter/) (glyph coverage verified locally, see §4.1)

## 2. Visual direction: "Ledger & Market"

RestockWise combines **the precision of a ledger** with **the warmth of the market**.

- **Ledger:** deep petrol ink, warm paper-toned canvas, ruled dividers instead of boxes, tabular figures, and calm, exact typography. This communicates reliability, accounting-grade trust and inventory intelligence.
- **Market:** a single saffron accent, used sparingly for brand moments. It recalls the warmth of Lagos trading life without folkloric decoration.

**Personality:** trustworthy · exact · calm · practical · warm · quietly premium.
**Not:** playful, childish, flashy, "AI", or a generic template.

### Why petrol instead of green
Petrol (a deep blue-green) sits between banking blue (trust) and growth green, and it is uncommon among Nigerian fintech brands. It also keeps green free to mean **success** alone. It reads well in sunlight at a 7.5:1 contrast ratio against white.

### Colour proportion guideline
Roughly **75% neutrals** (canvas, surfaces, ink) · **20% petrol** (actions, selection, key structure) · **≤5% saffron and status colours**. If a screen looks colourful, something is wrong.

## 3. Colour

All contrast values are WCAG 2.1 ratios computed during drafting. Values are hex. Tokens are named **semantically**. Components use semantic tokens, never raw ramps.

### 3.1 Brand ramps

**Primary: Petrol** (actions, selection, brand structure)

| Step | Hex | Typical use |
|---|---|---|
| 50 | `#E8F3F3` | Selected row/tile background, recommendation panel tint |
| 100 | `#CFE6E6` | Hover on tinted surfaces, subtle highlights |
| 200 | `#A2CDCE` | Chart de-emphasis bars, sequential low end (continuous scales only) |
| 300 | `#6FB0B2` | Ordinal chart ramp start |
| 400 | `#3E9093` | Chart ramp |
| 500 | `#1C7478` | **Focus ring**, chart ramp, icons on tinted surfaces |
| **600** | **`#0F5E63`** | **Primary brand and action colour** (buttons, active navigation, links) |
| 700 | `#0B4A4F` | Hover/pressed on primary, text on petrol-50 |
| 800 | `#08393D` | Pressed state |
| 900 | `#062A2D` | Rare: deepest brand surfaces |

**Secondary: Ink** (text, structure, dark surfaces such as the desktop sidebar)

| Step | Hex | Typical use |
|---|---|---|
| 50 | `#F3F5F6` | Desktop hover rows, subtle fills |
| 100 | `#E6E9EB` | Disabled backgrounds, skeleton base |
| 200 | `#CDD2D6` | Skeleton shimmer highlight, disabled borders |
| 300 | `#A9B0B7` | Secondary text **on ink-900 surfaces** (7.5:1) |
| 400 | `#80868D` | **Strong border** (input outlines, control boundaries) |
| 500 | `#646D77` | **Tertiary text** (hints, timestamps) |
| 600 | `#4B5560` | **Secondary text** (labels, descriptions) |
| 700 | `#33424D` | Icons on light surfaces (strong) |
| 800 | `#1F2E38` | Hover on dark surfaces |
| **900** | **`#14212A`** | **Primary text, key numbers, desktop sidebar background** |

**Accent: Saffron** (brand moments only)

| Step | Hex | Use |
|---|---|---|
| 50 | `#FEF7E8` | Background of brand moments (onboarding, first-sale celebration) |
| **500** | **`#F2B13C`** | **Accent**: logo mark, onboarding illustrations, brand highlights. Text on it is always ink-900 (8.7:1). |

**Saffron rules:** never used for text on light surfaces (1.9:1 on white). Never used for status, warnings, buttons or chart series. Never more than one saffron element per screen. On functional screens (sell, stock, orders, tables) it normally does not appear at all.

### 3.2 Neutrals and surfaces ("paper and ink")

| Token | Hex | Use |
|---|---|---|
| `bg.canvas` | `#F6F5F1` | App background: warm paper tone, reduces glare compared with pure white |
| `bg.surface` | `#FFFFFF` | List groups, inputs, sheets, dialogs, table bodies, cards |
| `bg.surface-sunken` | `#EFEDE7` | Wells: search field background on canvas, segmented control track |
| `bg.surface-inverse` | `#14212A` | Desktop sidebar, tooltips, inverse toasts |
| `bg.selected` | `#E8F3F3` | Selected row/tile, active filter chip |
| `bg.overlay` | `rgba(20,33,42,0.48)` | Scrim behind dialogs and sheets |
| `border.default` | `#E2E0D9` | Container outlines (decorative, not relied on for control boundaries) |
| `border.subtle` | `#EDEBE5` | Row dividers inside lists and tables |
| `border.strong` | `#80868D` | Input and control boundaries: 3.7:1 on white, 3.4:1 on canvas |
| `border.focus` | `#1C7478` | 2px focus ring (5.5:1 on white) |

### 3.3 Text

| Token | Hex | On white | On canvas | Use |
|---|---|---|---|---|
| `text.primary` | `#14212A` | 16.4:1 | 15.0:1 | Body, headings, numbers |
| `text.secondary` | `#4B5560` | 7.6:1 | 7.0:1 | Labels, descriptions, metadata |
| `text.tertiary` | `#646D77` | 5.3:1 | 4.8:1 | Timestamps, hints. **Never essential information.** |
| `text.disabled` | `#9AA0A6` | 2.6:1 | — | Disabled controls only (WCAG exempt). Always paired with a disabled cursor or state. |
| `text.inverse` | `#FFFFFF` | — | — | On petrol-600, ink-900 and critical solid |
| `text.inverse-secondary` | `#A9B0B7` | — | — | Secondary text on ink-900 (7.5:1) |
| `text.link` | `#0F5E63` | 7.5:1 | 6.9:1 | Links. Underlined in body copy, not in navigation. |

### 3.4 Interactive

| Token | Hex | Notes |
|---|---|---|
| `action.primary` | `#0F5E63` | White text 7.5:1 |
| `action.primary-hover` | `#0B4A4F` | |
| `action.primary-pressed` | `#08393D` | |
| `action.secondary-bg` | `#FFFFFF` | With `border.strong` and `text.primary` |
| `action.secondary-hover` | `#F3F5F6` | |
| `action.ghost-hover` | `#EFEDE7` | Ghost/tertiary buttons on canvas |
| `action.destructive` | `#B42318` | White text 6.6:1 |
| `action.destructive-hover` | `#912018` | |
| `action.disabled-bg` | `#E6E9EB` | With `text.disabled` |

### 3.5 Status

Each status has a **foreground** (text and icon), a **background** (tint), a **border**, and an **icon** (§5). Status is **never colour alone** (NFR-UX-03).

| Status | Foreground | Background | Border | fg on white | fg on bg | Meaning |
|---|---|---|---|---|---|---|
| **Success** | `#1A7A3A` | `#E8F5EC` | `#A9D8B6` | 5.4:1 | 4.8:1 | Completed, synced, verified, delivered, healthy stock |
| **Warning** | `#B54708` | `#FEF1E7` | `#F7C9A8` | 5.4:1 | 4.9:1 | Restock soon, needs attention, pending verification, price changed |
| **Critical** | `#B42318` | `#FDECEB` | `#F4B9B4` | 6.6:1 | 5.8:1 | Out of stock, sync failed, rejected, errors, destructive |
| **Info** | `#2456C7` | `#EAF0FC` | `#B7C9F2` | 6.5:1 | 5.7:1 | Syncing, in transit, neutral notices, tips |
| **Neutral** | `#4B5560` | `#EFEDE7` | `#E2E0D9` | 7.6:1 | — | Draft, archived, saved on this device / waiting to sync, not enough data |

Warning (burnt orange) and the saffron accent are kept apart by hue (orange vs. gold), by lightness (dark text vs. light fill), by role (saffron never appears in status contexts), and by always pairing status with an icon and label.

### 3.6 Domain semantics

**Stock health** (one mapping used everywhere)

| State | Status colour | Icon | Label example |
|---|---|---|---|
| Out of stock | Critical | `circle-x` | "Out of stock" |
| Negative or unreconciled stock | Critical | `circle-alert` | "Stock count required" (quantity shown with a true minus, in critical: "−2 tins"). Restock suggestions are paused. |
| Restock soon (at or below reorder point) | Warning | `triangle-alert` | "Restock soon · about 2 days left" |
| Healthy | Success (icon only, low emphasis) | `circle-check` | "About 12 days left" |
| Not enough data | Neutral | `circle-dashed` | "Still learning · no suggested quantity" / "Learning sales pattern" |
| Slow seller | Neutral | `turtle` | "Slow seller" |
| No sales in 30 days | Neutral | `archive` | "No sales in 30 days" |

**Healthy stock is deliberately quiet**: there is no green chip on every healthy row. Colour appears only where attention is needed.

**Sync state** (the offline visual language; behaviour in [UX_FLOWS §7](./UX_FLOWS.md#7-offline-and-sync-experience))

| State | Colour | Icon | Header label | Notes |
|---|---|---|---|---|
| Online, all synced | Neutral (text.secondary) | `cloud-check` | "Synced" | Quiet. **Only after server acknowledgement** of every operation. |
| Offline, nothing pending | Neutral | `cloud-off` | "Offline" | Calm. Offline is normal, not an error. |
| Waiting to sync | Neutral | `cloud-upload` | "4 waiting to sync" | **Not a warning.** Each change is already "Saved on this device"; it is queued for the server. |
| Syncing | Info | `refresh-cw` (rotates; static under reduced motion) | "Syncing…" | |
| Pending for a long time (default > 24 h) | Warning | `cloud-alert` | "12 not backed up" | Escalation nudge (FR-SYNC-11) |
| Needs attention (rejected operations) | Warning | `circle-alert` | "Needs attention" | Opens the Needs attention list (FR-SYNC-10) |
| Sync failed (repeated transient failure while online, or session expired) | Critical | `cloud-alert` / `log-in` | "Sync problem" / "Sign in to sync" | Tap gives details and actions |

### 3.7 Data visualisation colour (validated)

Charts follow the dataviz method. Palettes were checked with its validator (OKLCH lightness band, chroma floor, colour-blind separation, normal-vision separation, contrast against white).

- **Single series (most charts):** use the *emphasis* form. The highlighted mark (e.g. today) is `petrol-600 #0F5E63`. Context marks use `petrol-200 #A2CDCE`. Many single-series bar charts need no other colour.
- **Sequential (continuous magnitude, e.g. heatmaps):** petrol 50 → 900.
- **Ordinal (ordered discrete marks):** petrol `#6FB0B2 → #3E9093 → #1C7478 → #0B4A4F`. **Validator: all checks pass** (light end 2.46:1).
- **Categorical (supplier and admin only, when series identity is the point), fixed order, never cycled:**

| Slot | Hue | Hex |
|---|---|---|
| 1 | teal | `#00929A` |
| 2 | indigo | `#5A5FD8` |
| 3 | orange | `#CF7019` |
| 4 | magenta | `#C1468A` |
| 5 | olive | `#6F8A1D` |

  **Validator:** all checks pass for the 5-slot adjacent pairlist on white (worst colour-blind ΔE 12.5, worst normal-vision ΔE 18.6, all ≥3:1). The first three slots also pass all-pairs (worst ΔE 15.5), so scatter, bubble and map forms cap at **3 series**. Beyond 5, fold into "Other" or use small multiples.
  The brand petrol `#0F5E63` failed the chroma floor (it reads as grey in chart marks), which is why slot 1 is a brighter teal.
- **Chart ink:** labels, values and axes use text tokens (never series colours). Gridlines are hairlines in `#EDEBE5`. The baseline is `#CDD2D6`.
- Status colours are never used as series colours.

### 3.8 Dark mode
Not in the MVP. Tokens are semantic so a dark theme can be added later, with its own validated steps (not an automatic inversion). The desktop sidebar uses `bg.surface-inverse` as a deliberate dark element, not as a dark mode.

## 4. Typography

### 4.1 Typeface: IBM Plex Sans

**One family across the retailer, supplier and admin areas.** It is open source (SIL Open Font License). It is self-hosted and precached by the service worker so typography is correct offline.

Why IBM Plex Sans (candidates rendered and compared locally: Inter, IBM Plex Sans, Plus Jakarta Sans, Public Sans; Geist, Manrope, Figtree and Instrument Sans were rejected because their files lack the ₦ glyph):

| Criterion | Result |
|---|---|
| **₦ (U+20A6) coverage** | ✅ Verified, in the `latin-ext` subset |
| **Tabular figures** | ✅ Verified. Plex figures are **tabular by default** (1111 and 8888 render at identical widths), so quantities and money align without extra configuration. |
| **Character disambiguation** | ✅ `I`, `l` and `1` are clearly distinct (Plus Jakarta Sans failed this; it matters for product names and quantities) |
| **Character** | Engineered and exact, with a slightly technical "ledger" feel. Distinct from the ubiquitous Inter look of generic SaaS. |
| **Weights** | 100–700 available. **We ship 400, 500 and 600 only.** |

**Loading:** ship the `latin` and `latin-ext` subsets (or a custom subset that guarantees U+20A6), `font-display: swap`, weights 400, 500 and 600, roughly 3 to 6 files. A size budget is confirmed at M1. **Fallback stack:** `"IBM Plex Sans", system-ui, Roboto, "Segoe UI", Arial, sans-serif`.

**No second family.** IDs and codes (order numbers, OTP inputs) use Plex Sans with tabular figures, not a monospace face.

### 4.2 Weights
- **400 Regular:** body, descriptions, table cells.
- **500 Medium:** labels, buttons, table headers, emphasised numbers in rows.
- **600 Semibold:** headings, hero figures, product names in lists.
- No 300 or lighter (thin strokes degrade on low-end screens and in sunlight). No 700 (600 is enough contrast with 400 in Plex).

### 4.3 Type scale

Sizes are in CSS px and implemented in `rem` (16 px base) so browser and Android text-size settings are respected. Letter-spacing is 0 unless stated.

| Token | Size / line height | Weight | Retailer use | Supplier/admin use |
|---|---|---|---|---|
| `display` | 32 / 40 (−0.01em) | 600 | The one hero figure (today's sales) | Hero figure on overview (max one per page) |
| `title-lg` | 24 / 32 | 600 | Screen titles (non-tab screens) | Page titles |
| `title-md` | 20 / 28 | 600 | Sheet and dialog titles, product detail name | Section titles, dialog titles |
| `title-sm` | 17 / 24 | 600 | Section headers, list item names | Card titles |
| `body-lg` | 17 / 24 | 400 | Primary reading text, recommendation explanations | — |
| `body-md` | 15 / 22 | 400 | Secondary text, descriptions | Primary body (forms, descriptions) |
| `body-sm` | 14 / 20 | 400 | Metadata lines | **Table cells**, dense lists |
| `label-md` | 15 / 20 | 500 | Buttons, inputs, tabs | — |
| `label-sm` | 14 / 20 | 500 | Chips, field labels, bottom nav labels (12/16 allowed, see below) | Buttons, field labels, table headers |
| `caption` | 13 / 18 | 400 | Timestamps, helper text | Helper text, chart axis labels |
| `micro` | 12 / 16 | 500 | **Bottom navigation labels only** | Badges, chart tick labels |

Rules:
- **Minimum essential text is 13px**, and 12px is allowed only for navigation labels, badges and chart ticks. Retailer body text is never below 15px.
- No ALL-CAPS labels with letter-spacing (a generic dashboard trope that is harder to read). Use sentence case everywhere.
- Maximum line length is about 70 characters for reading text on desktop.
- Layouts must survive 130% text scaling (NFR-UX-06): no fixed-height text containers, and wrapping is allowed everywhere except numbers.

### 4.4 Numbers, money and units

| Rule | Example |
|---|---|
| Money: ₦ prefix, no space, thousands separators, no decimals unless kobo matter | `₦48,250` · `₦1,250.50` |
| Compact money only in summaries, with the full value on tap or hover | `₦1.25m` · `₦840k` |
| Negative money: true minus sign (U+2212), never parentheses on mobile | `−₦1,200` |
| Quantities always carry units, in the retailer's units | `2 cartons + 6 packs` · `86 packs` |
| Estimates are hedged and rounded | "about 2 days", never "1.8 days" |
| Percentages: integer unless precision matters | `12%` |
| Dates and times in Nigerian order | `Thu 5 Dec` · `5 Dec 2026` · `10:42` |
| Alignment | Numbers right-aligned in tables and lists. Units follow the number in the same cell. |
| Figures | Tabular everywhere (Plex default). Set `font-variant-numeric: tabular-nums` explicitly in number components so behaviour is preserved if the font ever changes. |
| Emphasis | A number's importance comes from **size and weight**, never from colour. Delta values may use success/warning colours **with** a sign and an icon. |

Formatting is centralised in `packages/shared` (Intl with locale `en-NG`, plus custom unit formatting), so it is identical in every area.

## 5. Iconography

- **Library:** Lucide React only. Import icons individually so they are tree-shaken.
- **Sizes:** `16` (dense tables, inline with 13–14px text) · `20` (default: buttons, list rows, inputs) · `24` (bottom navigation, sidebar, page-level) · `32` (empty states only).
- **Stroke:** 2px at every size (`absoluteStrokeWidth` at 32 so empty-state icons don't look heavier).
- **Colour:** inherits text colour (`currentColor`). Icons are never multicoloured. Status icons take the status foreground colour.
- **Labels:** navigation and primary actions always pair an icon with text. Icon-only buttons are reserved for universal actions (close, back, search, more, clear) and **always** have an accessible name and a tooltip on desktop.
- **Prohibited:** emoji, Unicode symbols (✓ ✗ → ⚠ ★), keyboard characters as icons, and custom icon fonts.
- **Every icon name in this document was checked against the Lucide icon set (version 1.88.0 of the `lucide-static` package) on 2026-12-05.** Lucide occasionally renames icons, so re-check names when the dependency is installed or upgraded.

### 5.1 Canonical icon map (one concept, one icon)

| Concept | Icon | Concept | Icon |
|---|---|---|---|
| Home | `house` | Search | `search` |
| Stock / inventory | `package` | Filter | `list-filter` |
| Sell / record sale | `shopping-basket` | Sort | `arrow-down-up` |
| Restock | `package-plus` | Add | `plus` |
| More | `menu` | Decrease / increase quantity | `minus` / `plus` |
| Orders / delivery | `truck` | Close | `x` |
| Suppliers | `store` | Back | `arrow-left` |
| Verified supplier | `badge-check` | Navigate into | `chevron-right` |
| Reports | `chart-column` | Overflow actions | `ellipsis-vertical` (mobile) / `ellipsis` (desktop) |
| Receive stock | `package-check` | Undo | `undo-2` |
| Adjust stock | `arrow-up-down` | Edit | `pencil` |
| Stock count | `clipboard-check` | Archive | `archive` |
| Sale history | `receipt` | Delete (rare) | `trash-2` |
| Cash | `banknote` | Calendar / date | `calendar` |
| Bank transfer | `arrow-right-left` | Phone | `phone` |
| POS / card | `credit-card` | Settings | `settings` |
| Why / explanation | `lightbulb` | Help | `circle-help` |
| How it's calculated | `calculator` | External link | `external-link` |
| Confidence low/med/high | `signal-low` / `signal-medium` / `signal-high` | App lock | `lock` |
| Not enough data | `circle-dashed` | Install app | `smartphone` |
| Success | `circle-check` | Synced | `cloud-check` |
| Warning | `triangle-alert` | Offline | `cloud-off` |
| Critical / error | `circle-x` | Pending sync | `cloud-upload` |
| Needs attention | `circle-alert` | Syncing | `refresh-cw` |
| Info | `info` | Sync failed | `cloud-alert` |
| Price changed | `tag` | Sign in | `log-in` |

## 6. Spacing, layout and grid

### 6.1 Spacing scale (4px base; aligns with Tailwind's default scale)

| Token | px | Tailwind | Typical use |
|---|---|---|---|
| `space-0.5` | 2 | `0.5` | Chart surface gap, icon nudges |
| `space-1` | 4 | `1` | Icon-to-text in badges |
| `space-2` | 8 | `2` | Icon-to-text in buttons, chip padding, tight stacks |
| `space-3` | 12 | `3` | Row vertical padding (dense), gaps inside cards |
| `space-4` | 16 | `4` | **Mobile screen gutter**, row padding, card padding |
| `space-5` | 20 | `5` | Card padding (comfortable) |
| `space-6` | 24 | `6` | **Section gap (mobile)**, desktop page padding |
| `space-8` | 32 | `8` | Section gap (desktop), large separations |
| `space-10` | 40 | `10` | Empty-state vertical padding |
| `space-12` | 48 | `12` | Page top spacing (desktop) |
| `space-16` | 64 | `16` | Rare: hero spacing in marketing or empty states |

No values outside this scale.

### 6.2 Breakpoints and layouts

| Name | Min width | Retailer PWA | Supplier / admin |
|---|---|---|---|
| base | 0 | **Design target.** Verified at **360, 375, 390 and 430 px.** | Stacked mobile layout: top bar with a menu drawer, tables become lists |
| `sm` | 640 | Phone layout, content column max 576px, centred | Same |
| `md` | 768 | Phone layout, content column max 768px; sheets become centred dialogs | Collapsible icon rail (64px) and content |
| `lg` | 1024 | **Desktop layout:** 240px sidebar replaces top bar and bottom nav; list + detail pane, basket panel, two-column Home (see SCREEN_INVENTORY §1.5) | Full sidebar (240px) and content |
| `xl` | 1280 | Same | **Design target for admin**. Content max 1440px. Optional detail side panel. |

- **Retailer:** a single column with a 16px gutter, a fixed top app bar (56px) and fixed bottom navigation (64px plus the safe-area inset). From `lg` (1024px) a deliberate desktop layout applies (sidebar navigation, side-by-side panes), defined in SCREEN_INVENTORY §1.5 and validated in the prototype.
- **Supplier and admin:** a 12-column grid with a 24px gutter at `lg+`, 24px page padding (32px at `xl`), a sticky page header, and a list → detail pattern (detail opens as a page, or as a side panel at `xl` for quick review queues).

### 6.3 Component heights

| Element | Retailer (mobile) | Supplier / admin (desktop) |
|---|---|---|
| Primary action button | **56** (bottom-of-screen actions) | 40 |
| Standard button | 48 | 36 (32 in dense table toolbars) |
| Input / select / search | 48 | 40 |
| List row, one line | 56 | 44 (table row 48 default, 40 compact) |
| List row, two lines | 64–72 | 56 |
| Chip / segmented control | 36 (hit area 48) | 32 |
| Top app bar / page header | 56 | 64 |
| Bottom navigation | 64 + safe area | — |
| Minimum touch target | **48 × 48** (visual may be smaller; padded hit area) | 32 × 32 pointer, 44 × 44 below `md` |

## 7. Shape, borders and elevation

### 7.1 Radius (only these values)

| Token | px | Used for |
|---|---|---|
| `radius-sm` | 4 | Badges, count pills (rectangular), chart bar ends, checkbox |
| `radius-md` | 8 | **Buttons, inputs, selects, chips, toasts, product tiles** |
| `radius-lg` | 12 | Cards and grouped containers, dialogs, popovers, bottom-sheet top corners, recommendation panels |
| `radius-full` | 9999 | Status pills, sync indicator, avatars, switches, radio |

Full-bleed lists (inventory, sales history) have **no radius**: they run edge to edge, separated by dividers.

### 7.2 Borders
- 1px `border.default` around containers that need definition on canvas (cards, tables, inputs on canvas).
- 1px `border.subtle` dividers between rows. Dividers are **inset 16px** on mobile lists with leading content and full-width in tables.
- 1px `border.strong` for input outlines. On focus, the outline becomes a 2px `border.focus` ring.
- A recommendation panel uses a **3px leading rule in petrol-600**. This is the one decorative border in the system and makes intelligence recognisable at a glance.

### 7.3 Elevation (used sparingly)

| Token | Value | Used for |
|---|---|---|
| `shadow-none` | none | Default. Hierarchy comes from canvas vs. surface, dividers and type. |
| `shadow-sm` | `0 1px 2px rgba(20,33,42,0.06), 0 4px 12px rgba(20,33,42,0.08)` | Dropdowns, popovers, the sticky basket bar, toasts |
| `shadow-lg` | `0 12px 32px rgba(20,33,42,0.16)` | Dialogs, bottom sheets, the desktop side panel |

No shadow on cards in normal flow. No coloured or glowing shadows.

## 8. Motion

| Token | Duration | Easing | Used for |
|---|---|---|---|
| `motion-instant` | 100ms | standard | Press feedback, colour changes |
| `motion-fast` | 150ms | standard | Hover, fades, toasts out |
| `motion-base` | 200ms | emphasised-decelerate | Sheets, dialogs and drawers entering |
| `motion-exit` | 150ms | emphasised-accelerate | Sheets and dialogs leaving |

- Easings: standard `cubic-bezier(0.2, 0, 0, 1)` · decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)` · accelerate `cubic-bezier(0.3, 0, 0.8, 0.15)`.
- No motion longer than 250ms in product UI. No bouncing, parallax or decorative loops.
- **Reduced motion (`prefers-reduced-motion: reduce`):** no translate or scale animations (sheets and dialogs fade in 100ms or appear instantly); the syncing icon does not rotate (a static icon plus the "Syncing…" label); skeleton shimmer is replaced by a static skeleton.
- A short **vibration** (about 10ms) confirms a recorded sale where the browser supports it and the user has not disabled it in settings.

## 9. Layering (z-index)
`base 0 · sticky (headers, basket bar) 10 · bottom-nav 20 · dropdown/popover 30 · drawer/sheet 40 · dialog 50 · toast 60 · tooltip 70`.

## 10. Accessibility requirements (system level)

- **Contrast:** text ≥ 4.5:1 (large text ≥ 3:1). Non-text control boundaries and focus indicators ≥ 3:1. Every token pair in §3 was computed. New pairs must be computed before use.
- **Focus:** visible on every interactive element, keyboard only (`:focus-visible`). A 2px `#1C7478` ring with a 2px offset in the surface colour. Never removed.
- **Touch:** retailer targets ≥ 48 × 48 px, with ≥ 8px spacing between adjacent targets.
- **Never colour alone:** status always has an icon and a label. Charts always have labels or a table view.
- **Text scaling** to 130% without loss. **Reduced motion** is respected (§8).
- **Semantics:** native elements first (button, a, input, select, table). Radix primitives (via shadcn/ui) where native elements can't do the job. Every icon-only control has an accessible name. Live regions announce sync state changes and toasts politely.
- **Sunlight:** status relies on dark foregrounds on light tints (not light text on saturated fills). The warm canvas reduces glare. Verified outdoors on a real device before the pilot (M8).
- **Language:** the `lang` attribute is set. Copy follows the plain-language rules in [DESIGN_DIRECTION §4](./DESIGN_DIRECTION.md#4-voice-and-copy).

## 11. Implementation mapping (for the build stage)

- Tokens are defined once as **CSS custom properties** (`--rw-color-bg-canvas`, `--rw-color-text-primary`, `--rw-radius-md`, …) and exposed through the **Tailwind theme** as semantic utilities (`bg-canvas`, `bg-surface`, `text-primary`, `text-secondary`, `border-subtle`, `rounded-md`, `shadow-sm`).
- Tailwind's default spacing scale is kept (it matches §6.1). Arbitrary values (`p-[13px]`) are forbidden by lint or review.
- **shadcn/ui** components are adopted selectively, and their CSS variables are mapped to RestockWise tokens: `--background → bg.canvas`, `--card → bg.surface`, `--foreground → text.primary`, `--primary → action.primary`, `--ring → border.focus`, `--radius → 8px`. Every adopted component is restyled to these specifications. Default shadcn styling is never shipped unreviewed.
- Number and money formatting comes from `packages/shared`, never inline.
- A visual reference page for tokens and components is built in M1 as an internal route (development only), not as a product page.
