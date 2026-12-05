# RestockWise — Component Guidelines

> Status: **Draft v1.0, proposed for approval** · Last updated: 2026-12-05
>
> Visual specifications for every component. All values refer to tokens in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md). Behaviour in context is described in [UX_FLOWS.md](./UX_FLOWS.md), and where each component appears in [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md).
>
> **Platforms:** "Mobile" means the retailer PWA, and the supplier/admin areas below `md`. "Desktop" means the supplier/admin areas at `md+`. Where only one value is given, it applies to both.

---

## 0. Universal rules

1. **States are mandatory.** Every interactive component specifies default, hover (pointer devices only), pressed, focus-visible, disabled and, where relevant, loading, selected and error.
2. **Focus:** 2px `border.focus` (`#1C7478`) ring with a 2px offset in the surface colour, shown on `:focus-visible`. Never removed, never replaced by colour alone.
3. **Disabled:** `action.disabled-bg` and `text.disabled`, no shadow, not-allowed cursor. **Disabled online-only actions explain why** with a helper line or tooltip (e.g. "Needs internet").
4. **Loading:** the component keeps its size (no layout shift). The label is replaced by a 16–20px spinner, or the label stays and a spinner appears at the leading edge for long operations. Repeat activation is blocked.
5. **Hover** is an enhancement only. Nothing is reachable *only* by hover (touch devices).
6. **Containers earn their place.** Default to full-width lists with dividers. Use a bordered card only to group content that is acted on together (a recommendation, an order summary, a form section on desktop).
7. **Copy:** sentence case and verbs on buttons ("Record sale", not "Submit"). No trailing full stops on labels. No ALL CAPS.

---

## 1. Buttons

### Variants
| Variant | Fill | Text | Border | Use |
|---|---|---|---|---|
| **Primary** | `action.primary` `#0F5E63` | white, `label-md` | none | The one main action per screen or sheet |
| **Secondary** | `bg.surface` | `text.primary` | 1px `border.strong` | Alternative actions |
| **Tertiary (ghost)** | transparent | `text.link` `#0F5E63` | none | Low-emphasis actions, inline "See all" |
| **Destructive** | `action.destructive` `#B42318` | white | none | Irreversible actions inside confirmations only |
| **Destructive secondary** | `bg.surface` | `#B42318` | 1px `#F4B9B4` | Destructive entry points (e.g. "Void sale" before confirmation) |
| **Icon button** | transparent | `text.secondary` icon | none | Close, back, overflow, clear |

### Sizes
| Size | Height | Horizontal padding | Icon | Radius | Use |
|---|---|---|---|---|---|
| `xl` | 56 | 20 | 20 | `md` | Retailer bottom-of-screen primary actions (full width) |
| `lg` | 48 | 16 | 20 | `md` | Retailer default |
| `md` | 40 | 16 | 20 | `md` | Desktop primary/secondary |
| `sm` | 36 (32 in dense toolbars) | 12 | 16 | `md` | Desktop secondary, table toolbars |
| Icon | 48 × 48 mobile / 36 × 36 desktop | — | 20–24 | `md` | — |

### States
| State | Primary | Secondary | Tertiary |
|---|---|---|---|
| Hover | `#0B4A4F` | bg `#F3F5F6` | bg `#EFEDE7` |
| Pressed | `#08393D` | bg `#E6E9EB` | bg `#E2E0D9` |
| Focus | Ring | Ring | Ring |
| Disabled | bg `#E6E9EB`, text `#9AA0A6` | border `#CDD2D6`, text `#9AA0A6` | text `#9AA0A6` |
| Loading | Spinner in white, width held | Spinner in `text.secondary` | — |

### Rules
- **One primary button per view.** On retailer screens the primary action sits at the bottom (sticky above the bottom navigation, or at the bottom of a sheet), full width, `xl`.
- Icon and label order: leading icon only when it aids recognition ("Record sale" with `shopping-basket`). No trailing arrows on buttons.
- Paired buttons on mobile stack vertically, with the primary on top in sheets and dialogs. On desktop they sit side by side, right-aligned, with the primary on the right.

---

## 2. Inputs and form fields

### Anatomy
`Label (label-sm, text.primary)` → `Input` → `Helper or error text (caption)`. Optional text goes in the label ("Cost price (optional)"). Placeholders are never used as labels.

### Text input
| Property | Mobile | Desktop |
|---|---|---|
| Height | 48 | 40 |
| Padding | 0 12 | 0 12 |
| Text | `body-lg` 17px (prevents mobile zoom; easier to read) | `body-md` 15px |
| Background | `bg.surface` | `bg.surface` |
| Border | 1px `border.strong` | 1px `border.strong` |
| Radius | `md` | `md` |
| Focus | 2px `border.focus` ring (replaces the border visually) | same |
| Error | 1px `#B42318` border, error text with `circle-x` 16px below, `aria-invalid` | same |
| Disabled | bg `#E6E9EB`, text `#9AA0A6`, border `#CDD2D6` | same |
| Read-only | No border, `bg.surface-sunken`, text `text.primary` | same |

### Specialised inputs
- **Money input:** a fixed `₦` prefix inside the field, the numeric keyboard (`inputmode="decimal"`), formatted with separators on blur, stored as kobo.
- **Quantity input:** see the Quantity stepper (§20).
- **Phone input:** a fixed `+234` prefix, `inputmode="tel"`, grouped display `803 123 4567`.
- **OTP input:** 6 separate boxes (48 × 56 mobile), tabular digits, auto-advance, paste support, `autocomplete="one-time-code"`.

### Validation timing
Validate on blur and on submit, never on every keystroke. Errors clear as soon as the value becomes valid. On submit, focus moves to the first error and an error summary appears at the top for long desktop forms. Validation messages come from the shared Zod schemas, with human copy ("Enter a price above ₦0").

---

## 3. Search fields

| Property | Mobile | Desktop |
|---|---|---|
| Height | 48 | 40 |
| Background | `bg.surface-sunken` on canvas; `bg.surface` with border inside white panels | `bg.surface`, 1px `border.default` |
| Leading icon | `search` 20, `text.tertiary` | `search` 16 |
| Clear | `x` icon button appears when there is text | same |
| Radius | `md` | `md` |

- Results update as you type (debounced about 150ms). Local search (Dexie) is instant and works offline.
- Search matches name, brand, size and (later) barcode, ignoring case, accents and spacing ("peak 400" finds "Peak Milk 400g").
- **No-result state** offers the next step: "No products match 'malt'. [Add 'malt' as a new product]".
- On the Sell screen the search field does **not** autofocus (the keyboard would hide the product grid). On the Stock screen it can autofocus when opened from a search shortcut.

---

## 4. Select controls and dropdowns

| Control | When | Spec |
|---|---|---|
| **Segmented control** | 2–4 mutually exclusive options visible at once (e.g. payment method, period "Today / 7 days / 30 days") | Track `bg.surface-sunken`, radius `md`, height 36 (hit area 48). Selected segment `bg.surface` with `shadow-sm` and `text.primary` 500. Unselected `text.secondary`. |
| **Native select / bottom-sheet picker (mobile)** | 5+ options | Field looks like an input with a `chevron-down` 20. On mobile it opens a **bottom sheet** list (rows 56, selected row with `check` 20 in petrol). |
| **Select / combobox (desktop)** | 5+ options; combobox when the list is searchable or long | 40 high, opens a popover (`bg.surface`, `shadow-sm`, radius `lg`, max height 320, rows 36, keyboard navigable, type-ahead). |
| **Dropdown menu (actions)** | Overflow actions | Popover with rows of 36 (desktop) or a bottom sheet with rows of 56 (mobile). Leading icon 16/20 plus label. Destructive items last, in critical text, separated by a divider. |

---

## 5. Navigation

### 5.1 Retailer bottom navigation
- 5 destinations: **Home · Stock · Sell · Restock · More** (rationale in [UX_FLOWS §2](./UX_FLOWS.md#2-retailer-navigation-decision)).
- Height 64 plus the safe-area inset. `bg.surface`. 1px `border.default` top. No shadow.
- Each item has a 24px icon over a 12/16 `micro` label. The hit area is the full cell (≥ 72 × 64 at 360px wide).
- **Active:** icon and label in `#0F5E63`, label weight 600, a 32 × 4 indicator bar in petrol-600 above the icon (radius `full`). **Inactive:** `text.secondary`.
- **Sell is emphasised:** its icon sits in a 48 × 32 petrol-600 pill with a white icon, and the label stays below. It is still a tab, not a floating button, so it keeps the bar's layout.
- Badges: a count badge on Restock (urgent items) and a dot on More (sync attention), in critical or warning colours with text alternatives ("Restock, 3 urgent").
- The bar hides while the on-screen keyboard is open. It is never hidden on scroll (predictability over screen space).

### 5.2 Retailer top app bar
- Height 56, `bg.canvas` (blends into the page; no coloured header).
- **Tab screens:** shop name (`title-sm`) on the left. The **sync indicator** (§19) sits on the right, always visible.
- **Pushed screens:** back `arrow-left` icon button, title (`title-sm`, truncated), optional trailing action. The sync indicator collapses to icon-only, still visible.
- A 1px `border.subtle` bottom border appears only after scrolling.

### 5.3 Desktop sidebar (supplier/admin)
- 240px wide (64px collapsed rail at `md`). `bg.surface-inverse` `#14212A`. This dark sidebar is the anchor of the desktop identity and differs from the light retailer app.
- Top: product name ("RestockWise Supplier" / "RestockWise Admin") and environment badge (Staging) if applicable.
- Items: 40 high, 20px icon plus `label-sm`, `text.inverse-secondary`. Hover: bg `#1F2E38`, text white. **Active:** bg `#1F2E38`, white text, a 3px petrol-300 `#6FB0B2` leading bar (5.6:1 on the hover surface). Counts are right-aligned (`micro`, tabular).
- Groups have quiet headings (`caption`, `#A9B0B7`, sentence case). No ALL CAPS.
- Bottom: account menu (name, role, sign out).

### 5.4 Desktop page header
64 high, sticky, `bg.canvas` with a bottom `border.subtle` on scroll. Breadcrumb (`caption`) above the `title-lg` page title. Primary action on the right (one), secondary actions in an overflow menu.

---

## 6. Tabs

- **Usage:** switching between views of the *same* object or list (e.g. Orders: New · Accepted · Dispatched · Completed). Never for primary navigation.
- Underline style: height 48 mobile / 40 desktop, `label-md` / `label-sm`. Active: `text.primary` 600 with a 2px petrol-600 underline. Inactive: `text.secondary`. A 1px `border.subtle` baseline runs across.
- Counts appear inline after the label in `text.tertiary` tabular ("New 4").
- On mobile, tabs scroll horizontally if they overflow. Never wrap to two lines.

---

## 7. Dialogs

- **Mobile:** prefer **bottom sheets** (§8). Centred dialogs are used only for short blocking confirmations, with width `calc(100% − 32px)`, max 400.
- **Desktop:** centred, widths 400 (confirmation) / 560 (form) / 720 (complex), radius `lg`, `shadow-lg`, padding 24, scrim `bg.overlay`.
- Anatomy: title (`title-md`), body (`body-md`), actions (right-aligned on desktop, stacked on mobile). Close `x` at the top right except in destructive confirmations, where Cancel is explicit.
- Focus is trapped while open and returns to the trigger on close. Esc closes non-destructive dialogs.
- Never stack dialogs.

### 7.1 Confirmation dialogs
- Use them **only for irreversible or high-impact actions**: voiding a sale beyond the undo window, archiving a product with stock, rejecting a supplier, cancelling an order, discarding a rejected sync operation, logging out with unsynced data.
- **For reversible actions, use undo instead** (toast with Undo).
- Title states the action and object: "Void this sale?". Body states the consequence in one or two sentences: "Stock will go back up by 2 packs. This can't be undone."
- Buttons: Cancel (secondary) and a specific destructive verb ("Void sale"). Never "OK" / "Yes".
- When a reason is required (admin and supplier actions feed the audit log), the dialog includes a required reason field, and the confirm button stays disabled until it is filled.

---

## 8. Drawers and bottom sheets

| Type | Where | Spec |
|---|---|---|
| **Bottom sheet** | Retailer and mobile web | Radius `lg` top corners, `shadow-lg`, drag handle 32 × 4 (`#CDD2D6`), content scrolls inside, sticky footer for the primary action. Swipe down or tap the scrim to dismiss (unless there are unsaved changes, then confirm). **Android layout rules (2026-12-05):** the scrim is sized to the dynamic viewport (`100dvh`, not `inset: 0`, which can extend under Chrome's toolbars); the sheet is at most `100dvh` minus the top inset; header and footer never shrink and only the content scrolls; the footer's bottom padding is `max(12px, env(safe-area-inset-bottom))` with `viewport-fit=cover`; footer buttons keep the 16px gutters, and a full-width button beside another shrinks instead of overflowing. |
| **Side drawer** | Desktop | Right side, width 480 (detail/quick edit) or 640, full height, `shadow-lg`, header with title and close, footer with actions. Used for quick review (verification queue, order detail from a list) without losing list context. |
| **Navigation drawer** | Supplier/admin below `md` | Left, 280 wide, same content as the sidebar, light surface on mobile. |

Bottom-sheet uses in the retailer app: quantity entry, basket review, adjust stock, payment method, filters, product quick actions, "How was this calculated?".

---

## 9. Toast notifications

- Position: mobile, bottom (above the bottom navigation and basket bar), 16px gutters; desktop, bottom-right, width 360.
- Style: `bg.surface-inverse` `#14212A` with white text (high contrast in sunlight), radius `md`, `shadow-sm`, min height 48, padding 12 16, leading status icon 20 in the on-dark status tint listed below, optional single action (e.g. **Undo**) in petrol-100 `#CFE6E6` (12.6:1), 600.
- Duration: 4s (6s with an action, persistent while focused or hovered). One at a time; new toasts replace old ones.
- Announced via `aria-live="polite"` (`assertive` only for errors that block the user).
- **Content pattern:** what happened, plus the useful consequence. "Sold 2 × Peak Milk 400g · 14 left". Offline: "Sale recorded · Saved on this device. Waiting to sync…" with a `cloud-upload` icon. Never say "synced" or "backed up" in a toast for a change the server has not acknowledged.
- **Not for errors that need action.** Those use inline errors or banners.

> On-dark icon tints: success `#7FD49B`, warning `#F7B27A`, critical `#F39A93`, info `#9DB8F2`. Each reads on `#14212A` at ≥ 7.6:1 (computed). They are used **only** inside inverse surfaces.

---

## 10. Banners (inline alerts)

- Full-width within content (mobile: edge to edge below the app bar; desktop: within the content column), radius `none` on mobile and `md` on desktop.
- Status background tint, 1px status border (bottom-only on mobile), leading status icon 20, title (`label-md`) plus optional body (`body-sm`), optional action (tertiary button) and optional dismiss.
- **Uses:** "12 sales from yesterday are saved only on this device" (warning), "Prices changed for 2 items" (warning), "You're offline. Ordering needs internet." (neutral), "New version ready · Reload" (info), "Couldn't sync 2 changes · Review" (warning).
- Maximum one banner per screen, chosen by priority: critical > warning > info > neutral.

---

## 11. Status indicators and badges

### 11.1 Status pill
- Height 24 (mobile 28), radius `full`, padding 0 10, `label-sm` 500, 16px leading icon, status background, foreground and border.
- Text always accompanies the colour ("Out of stock", "Verified", "Dispatched").
- **Retailer stock rows** use a **status line** (icon plus text in the status foreground, no pill) under the product name, to reduce visual noise in long lists. Pills are used in detail headers and on desktop tables.

### 11.2 Count badge
Minimum width 20, height 20, radius `full`, `micro` 500 tabular, critical solid (`#B42318` with white) for urgent counts and `#E6E9EB` with `text.primary` for neutral counts. Above 99 shows "99+".

### 11.3 Tag (metadata)
Height 24, radius `sm`, `bg.surface-sunken`, `text.secondary`, `caption`. Examples: category, unit, "Demo data".

### 11.4 Order status mapping
| Order status | Status style | Icon |
|---|---|---|
| Placed | Info | `clock` |
| Accepted | Info | `circle-check` |
| Dispatched | Info | `truck` |
| Delivered / Received | Success | `package-check` |
| Rejected / Cancelled | Critical | `circle-x` |
| Disputed | Warning | `circle-alert` |

### 11.5 Supplier verification mapping
Pending → Warning `clock` · Verified → Success `badge-check` · Rejected → Critical `circle-x` · Suspended → Critical `ban`.

---

## 12. Tables (supplier and admin)

- **Index table pattern:** the whole row is clickable and opens detail. Hover row bg `#F3F5F6`. Row actions (overflow `ellipsis`) appear on hover/focus and are always visible on touch.
- Header row: 40 high, `bg.surface`, `label-sm` 500 `text.secondary`, sentence case, sortable headers with an `arrow-down-up` / `arrow-up` / `arrow-down` 16 icon and `aria-sort`. Sticky on vertical scroll.
- Body rows: 48 default (40 compact toggle), `body-sm`, 1px `border.subtle` dividers, no zebra striping.
- **Alignment:** text left, numbers right (tabular), status pills left, dates right-aligned in tabular form. Column headers align with their data.
- First column: primary identifier (`body-sm` 500, `text.primary`) with an optional second line (`caption`, `text.tertiary`).
- **Selection:** checkbox column (40 wide) only where bulk actions exist. When rows are selected, a **bulk action bar** replaces the table toolbar: "3 selected · [Verify] [Reject] [Clear]".
- **Toolbar** above the table: search (left, 320 wide), filter chips/buttons, view options and export (right). Active filters show as removable chips beneath.
- **Pagination:** server-side. "1–50 of 1,284" plus previous/next and a page-size selector (25/50/100). No infinite scroll in admin tables.
- **Empty, loading and error** states render inside the table frame (header retained): skeleton rows (5), empty state with explanation and action, error with retry.
- **Responsive:** below `md`, tables convert to **stacked list rows** (primary identifier, key number right, status line). There is no horizontal scrolling for primary workflows. Horizontal scroll with a sticky first column is allowed only for wide analytical tables.
- Container: `bg.surface`, 1px `border.default`, radius `lg`, with the table inside (no extra card padding).

---

## 13. Data cards and stat tiles

- **Stat tile** (from the dataviz contract): label (`label-sm`, `text.secondary`, sentence case, no colon) · value (`title-lg` 600, or `display` for the single hero) · optional delta (signed, vs. a named period, icon `trending-up` / `trending-down` plus colour only when "good" is unambiguous, e.g. revenue) · optional sparkline (12 points, petrol-200 with the current point in petrol-600).
- **Every tile states its period and source** ("Today", "Last 7 days", "Delivered orders, last 30 days").
- **No data:** the value shows "—" with the explanation "No sales recorded yet today". **Never a fake zero, and never a placeholder number.**
- Retailer: **one hero figure** (today's sales) without a card, set directly on the canvas. Secondary figures appear as inline text ("23 sales · 54 items so far today"; no comparison with previous days, FR-HOME-04), not tiles.
- Desktop: a row of at most 4 tiles at the top of overview pages, as a single bordered container divided by 1px vertical dividers (not 4 separate floating cards).
- A **data card** (bordered container `bg.surface`, radius `lg`, padding 16/20, `title-sm` header with an optional action) groups a chart or short list with its title.

---

## 14. Charts

Follow [DESIGN_SYSTEM §3.7](./DESIGN_SYSTEM.md#37-data-visualisation-colour-validated) and the dataviz method:

| Retailer question | Form | Notes |
|---|---|---|
| How did sales go this week? | **Column chart**, one column per day, today emphasised (petrol-600) and other days petrol-200 | A title states the takeaway ("₦48,200 this week"). Value label on today's cap only. Tap a column for a tooltip. |
| What sells most? | **Ranked horizontal bars** (top 5–10), one hue, value at the tip | Product names left, values right in tabular figures |
| How long will stock last? | **Meter** per product (days of cover vs. target), fill coloured by stock-health status, track a lighter step | Used in product detail, not in long lists |
| Supplier revenue trend | **Line** (2px), single series petrol-600 with a 10% area wash; crosshair tooltip | Supplier/admin |
| Orders by status over time | **Stacked columns**, categorical slots 1–5, legend always present, 2px surface gaps | Supplier/admin |

Rules: bars ≤ 24px thick with 4px rounded data ends and square baselines, 2px lines, hairline gridlines, one y-axis (**never dual-axis**), no pies or donuts, a legend for ≥ 2 series, labels in text colours, a table view available for every chart (desktop: "View as table" toggle; retailer: the list below the chart serves this). Hover/tap tooltips on every chart. **Charts never render without data.** With fewer than 2 data points, show the empty state instead.

Implementation note: choose a lightweight chart library (or hand-rolled SVG for the few retailer charts) within the bundle budget. This is a build-stage decision.

---

## 15. Empty states

- Anatomy: 32px icon (`text.tertiary`, no circle background) → title (`title-sm`) → one-sentence explanation (`body-md`, `text.secondary`) → one primary action, plus an optional secondary link. Centred, padding 40 vertical, max width 320.
- **Each empty state explains what will appear and how to get it.**

| Screen | Copy pattern |
|---|---|
| Stock (no products) | "Add the products you sell" / "Start with common products in your shop, or add your own." / [Pick common products] [Add a product] |
| Sales history (none today) | "No sales recorded today" / "Sales you record appear here." / [Record a sale] |
| Restock (not enough data) | "Learning your shop" / "After about a week of recording sales, we'll show what to restock and when." / [Record a sale] |
| Restock (all healthy) | "Nothing needs restocking now" / "We'll show products here when they're running low." (no action) |
| Needs attention (none) | "Everything is synced" (`cloud-check`) |
| Supplier orders (none) | "No new orders" / "New orders from shops appear here." |
| Admin queue (none) | "No suppliers waiting for review" |
| Search (no results) | "No products match 'malt'" / [Add 'malt' as a product] |
| Filtered (no results) | "No products match these filters" / [Clear filters] |

No illustrations in functional empty states. Saffron illustrations are reserved for onboarding and first-run moments.

---

## 16. Loading skeletons

- Skeleton blocks in `#E6E9EB` with radius `sm`, matching the final layout (row heights, text widths at 40–80%, number blocks right-aligned).
- Shimmer: a highlight `#CDD2D6` sweep at 1.2s linear; **static under reduced motion**.
- Show skeletons only after 150ms (avoid flashes). Most retailer screens read from IndexedDB and should rarely need them. They are used mainly for online data (listings, orders, supplier/admin).
- Spinners are used only for in-place actions (buttons) and short blocking operations, never for whole pages.
- Long operations (initial sync or restore) show a **determinate progress** line with plain text ("Restoring your shop · 1,240 of 3,000 records").

---

## 17. Error states

| Type | Pattern |
|---|---|
| Field validation | Inline under the field (§2) |
| Action failed (online-only) | Inline banner near the action: what failed, why if known, what to do. "Couldn't place order. You're offline. Your cart is saved." [Retry] |
| Data failed to load | In place of content: `circle-x` 32 icon, "Couldn't load orders", reason in plain language, [Try again]. Previously cached data stays visible with a "Last updated 10:42" label. |
| Sync rejected | Needs attention list items (UX_FLOWS §7.4) |
| Page not found / unknown route offline | Full page: title, explanation, [Go to Home] |
| Unsupported browser | Full page: "Open RestockWise in Chrome" with steps (UX_FLOWS §7.7) |

No error codes in primary messages (codes may appear in a collapsible "Details" for support). The user's input is never cleared on error.

---

## 18. Product tile (Sell grid)

- Used only in the **Sell** grid (fast selection). Not used for inventory browsing, which uses rows.
- Size: 2 columns at 360–389px, 3 columns at ≥ 390px. Gap 8. Min height 88. Radius `md`. `bg.surface` with a 1px `border.default`. Padding 12.
- Content: product name (`label-md` 500, up to 2 lines, ellipsis) → price (`body-sm` tabular `text.secondary`) → stock left (`caption`; status colour plus icon only when low or out: "6 left", "Out of stock").
- Optional thumbnail (40 × 40, radius `sm`) at the top when a photo exists. Text-only tiles are the norm.
- **Tap:** adds 1 base unit to the basket, with press feedback (scale 0.98, 100ms; no scale under reduced motion). A **count badge** (petrol-600, white, top right) shows the quantity in the basket.
- **Long-press or the badge:** opens the quantity sheet (stepper, unit switch, price override).
- **Selected (in basket):** border 2px petrol-600, bg `#E8F3F3`.
- **Out of stock:** still tappable (sales may happen with unrecorded stock). Stock text shows "Out of stock" in critical with an icon. Not dimmed into a disabled look.
- Accessible name: "Peak Milk 400g, ₦850, 6 left, 2 in basket".

---

## 19. Sync status indicator

- Lives in the retailer top app bar, right side, always visible on every retailer screen.
- Pill: height 32 (hit area 48), radius `full`, padding 0 12, 16px icon plus `label-sm`, colour per [DESIGN_SYSTEM §3.6](./DESIGN_SYSTEM.md#36-domain-semantics) sync states. Neutral states have no background (icon plus text only). Warning and critical states use the status tint and border.
- Tap opens **Sync details** (screen R-SYNC).
- Collapses to icon-only on pushed screens and narrow layouts, keeping its accessible name ("4 changes saved on this device, waiting to sync").
- State changes are announced politely via a live region. They never animate in a distracting way.
- A **connectivity-change toast** appears once on going offline ("You're offline. Sales are still saved on this device.") and once on reconnecting with pending items ("Back online · syncing 4 changes"). It is not repeated on every flicker (debounced 5s).

---

## 20. Quantity stepper with unit switcher

- Layout: `[ − ]  quantity  [ + ]`, with the unit selector beside it (segmented control: "Packs | Cartons") when the product has pack units. **Restock list and restock suggestions use individual units only**; a conversion line shows the pack equivalent when pack data exists.
- Stepper buttons 48 × 48 (`minus` / `plus` 24), quantity display `title-md` tabular, centred, min width 64. Tapping the number opens the numeric keypad (`inputmode="numeric"`).
- A **conversion line** below in `body-sm` `text.secondary`: "2 cartons = 80 packs". Stock-after preview: "Stock after sale: 14 packs".
- Long-press on +/− repeats (accelerating). Minimum 1 for sales. Adjustments can be signed via the reason choice, not by negative entry.

---

## 21. Inventory row

- Full-width row, `bg.surface`, min height 64, padding 12 16, dividers inset 16.
- Left: product name (`title-sm` 600, 1–2 lines) → status line (`body-sm`): stock-health icon 16 plus text in status foreground when attention is needed; otherwise `text.secondary` days-of-cover text ("About 12 days left") or the category.
- Right: quantity (`title-sm` 500, tabular) with unit (`body-sm` `text.secondary`) on a second line or inline ("40 packs"; "1 carton + 12 packs" as a secondary line where useful).
- Optional thumbnail 40 × 40 on the left when photos are enabled.
- Tap → Product detail. No swipe actions (poor discoverability). Pending local edits show a small `cloud-upload` 16 icon in `text.tertiary` after the name.

---

## 22. Recommendation panel (Restock intelligence)

The product's signature component. **Distinct but not loud.**

- Container: `bg.surface`, 1px `border.default`, a **3px petrol-600 leading rule**, radius `lg`, padding 16.
- Header row: product name (`title-sm`) · urgency on the right as a status line ("About 2 days left", warning icon and text; "Out of stock", critical).
- Facts row (tabular, `body-sm` `text.secondary`, inline): "40 packs left · sells ~18 a day".
- **Suggestion** (`body-lg` 600 `text.primary`), in **individual units**: "Buy about 140 packs", followed by an optional pack equivalent in `text.secondary` ("· 3 cartons + 20 packs") **only when pack data exists**. Never auto-rounded to packs (FR-ENG-06).
- **Reason** (`body-md` `text.secondary`, 1–2 sentences, from engine explanation data): "Sells about 18 packs a day. This brings you to about 10 days of stock."
- **Confidence line** (`caption`): `signal-high` / `signal-medium` / `signal-low` icon plus "Based on 28 days of sales" / "Based on 9 days of sales · estimate may change". Count-based inference: "Based on stock counts".
- Actions: primary "Add to restock list" (`lg`, full width in list context), secondary icon button `ellipsis-vertical` (Snooze 3 days, Dismiss, Change quantity), and tertiary link "How was this calculated?" (`calculator`), which opens a bottom sheet with the inputs table.
- Done state: after "Add to restock list", the panel collapses to a single row "On list · 140 packs" (tap to remove) for the session.
- **Still-learning state** (insufficient data, FR-ENG-11): neutral sunken panel, no petrol rule, `circle-dashed`, title "Still learning · no suggested quantity", the reason ("Only 4 days of sales recorded. RestockWise needs at least 7 days to estimate how fast this sells."), and the manual threshold status if one is set. **No quantity and no confidence line.** Action: "Add to list", which opens a quantity picker (the retailer chooses the amount).
- **Count-required state** (negative or unreconciled balance, FR-ENG-13): no petrol rule and no quantity. Status line "Stock count required · balance −2 tins" in critical, a critical-tinted note explaining why no suggestion is possible, and a primary **Count stock** button that opens the count sheet. Shown above all other suggestions.
- No sparkles, no "AI", no gradients.

---

## 23. Order summary

- **Retailer (cart review / order detail):** grouped by supplier, each group in a bordered container (radius `lg`). The header has the supplier name, `badge-check` if verified, and the delivery estimate. Line items are rows: name, quantity in packs with the base-unit equivalent, line total right (tabular). Footer rows: Subtotal, Delivery, **Total** (`title-sm` 600). A status pill and timeline appear on order detail.
- **Price-change notice:** changed lines show the old price struck through (`text.tertiary`), the new price (`text.primary`) and a `tag` icon with "Price changed". A summary banner at the top asks the retailer to accept.
- **Supplier/admin order detail (desktop):** two columns at `lg`. Left: items table and totals. Right: status, a timeline of events (time, actor, reason), the shop and delivery details, and actions (Accept/Reject/Dispatch/Delivered) with reason dialogs where required.
- The **timeline** is a vertical list of events: a 12px dot (status colour) on a 2px `border.default` line, event label (`body-sm` 500), time and actor (`caption`). The current state is emphasised.

---

## 24. Other controls

| Control | Spec |
|---|---|
| **Checkbox** | 20 × 20 visual (48 hit area on mobile), radius `sm`, 1.5px `border.strong`; checked: petrol-600 fill, white `check` 14 |
| **Radio** | 20 × 20, radius `full`; selected: 6px petrol-600 inner dot plus petrol border. In retailer lists prefer **selectable rows** (whole row tappable, trailing check). |
| **Switch** | 44 × 24 track (48 hit), off `#80868D` (3.7:1 boundary), on petrol-600, white thumb 20. For instant-apply settings only. |
| **Filter chip** | Height 36 (48 hit), radius `md`, 1px `border.default`, `label-sm`; selected: bg `#E8F3F3`, border petrol-600, text petrol-700, leading `check` 16 |
| **Tooltip (desktop)** | `bg.surface-inverse`, white `caption`, radius `sm`, padding 6 8, 500ms delay, never holds essential information |
| **Avatar / initials** | 32 desktop / 40 mobile, radius `full`, `bg.surface-sunken`, initials `label-sm` |
| **Divider** | 1px `border.subtle`, inset 16 on mobile lists |
| **Link** | `text.link`, underlined in body text, 500 |

---

## 25. PWA-specific components

| Component | Spec |
|---|---|
| **Install invitation sheet** | Bottom sheet after the first recorded sale (not on first visit): `smartphone` icon, "Add RestockWise to your home screen", "Open it like an app, even without internet." [Install] (Chromium prompt) / [Show me how] (manual steps), "Not now". Max 3 prompts, spaced at least 7 days apart. |
| **Update banner** | Info banner "New version ready" [Reload]. Never shown while a sale or count is in progress. |
| **Unsupported browser page** | Full page, no app chrome: steps to open in Chrome, with a copy-link button. |
| **Offline fallback page** | Branded minimal page for uncached routes: "This page isn't available offline" [Go to Home]. |
| **Storage warning** | Warning banner when persistence is denied and storage is low, or when data is old and unsynced. Links to Sync details. |
| **App lock** | Full-screen PIN pad (4–6 digits, 64px keys, tabular), shop name, "Forgot PIN" → sign in again online. |
