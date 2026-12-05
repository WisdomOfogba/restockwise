# RestockWise — Screen Inventory

> Status: **Draft v1.0, proposed for approval** · Last updated: 2026-12-05
>
> Every planned screen, with its purpose, primary action, content priority, offline category and requirement mapping. Wireframes are **structural sketches**, not visual designs. Visual treatment comes from [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) and [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md). Flows are in [UX_FLOWS.md](./UX_FLOWS.md).
>
> **Offline category** (TECHNICAL_ARCHITECTURE §6): **A** = opens offline with cached data · **B** = business actions work offline · **C** = online-only. **Priority** = PRD priority (P1–P4). **M** = roadmap milestone.
>
> Example names, products and amounts in wireframes are **illustrative layout content**, not real data, customers or results.
>
> In wireframes, bracketed names (e.g. `[search]`) and simple glyphs (☁ ⚠ ⊗ ⌂) only **mark where a Lucide icon goes**. They are never rendered as interface characters.

---

## 1. Retailer PWA (mobile, 360–430 px)

### 1.1 Shell and system screens

| ID | Screen | Purpose | Primary action | Offline | P | M |
|---|---|---|---|---|---|---|
| R-WELCOME | Welcome | What RestockWise does, start sign-in | Get started | C | P1 | M1 |
| R-PHONE | Phone number | Enter phone (+234) | Send code | C | P1 | M1 |
| R-OTP | Verify code | 6-digit OTP, resend timer | Verify | C | P1 | M1 |
| R-SHOP-SETUP | Shop setup | Shop name, your name, type, area | Continue | C | P1 | M1 |
| R-QUICKSTART | Pick common products | Seed catalogue quickly (FR-AUTH-06) | Continue (n selected) | C* | P1 | M2 |
| R-OPENING-STOCK | Opening stock | Initial counts, skippable (FR-AUTH-07) | Save stock | B | P1 | M2 |
| R-RESTORE | Restoring your shop | Progress when signing in on a new device (FR-SYNC-08) | — (progress) | C | P1 | M3 |
| R-LOCK | App lock | PIN entry (FR-AUTH-03) | Unlock | B | P1 | M1 |
| R-REAUTH | Sign in to sync (sheet) | Re-authenticate an expired session | Send code | C | P1 | M3 |
| R-OFFLINE-FALLBACK | Page unavailable offline | Uncached route fallback (FR-PWA-05) | Go to Home | A | P1 | M1 |
| R-UNSUPPORTED | Open in Chrome | Unsupported browser guidance (NFR-COMPAT-03) | Copy link | — | P1 | M1 |

*Quick-start list is fetched online during onboarding.

### 1.2 Main areas

| ID | Screen | Purpose | Primary action | Key content (priority order) | Offline | P | M |
|---|---|---|---|---|---|---|---|
| R-HOME | Home | Daily overview (UX_FLOWS §11) | Record sale (via Sell tab) / top recommendation action | Sync, attention banner, today's sales, restock soon, out of stock, quick actions, week chart | A+B | P1/P2 | M2/M4 |
| R-STOCK | Stock list | Browse, search, filter stock | Add product | Summary strip, search, filters, inventory rows (needs attention first) | B | P1 | M2 |
| R-PRODUCT | Product detail | Everything about one product | Receive / Adjust / Count | Stock, cover meter, recommendation, actions, sales mini-chart, history, details | B | P1 | M2/M4 |
| R-PRODUCT-EDIT | Add / edit product | Create or edit a product | Save product | Name, unit, price, pack units, more details (cost, category, threshold, photo) | B | P1 | M2 |
| R-ADJUST (sheet) | Adjust stock | Damage, expiry, loss, correction | Save adjustment | Reason chips, quantity, stock-after | B | P1 | M2 |
| R-RECEIVE | Receive stock | Record purchases (one or many products) | Save | Product lines, quantities and units, optional cost and supplier | B | P1 | M2 |
| R-COUNT | Stock count (guided) | Count products step by step | Next / Finish count | Scope, progress, product, quantity entry, differences summary | B | P1 | M2 |
| R-SELL | Sell | Record sales fast (UX_FLOWS §4) | Record sale | Search, category chips, product grid, basket bar | B | P1 | M2 |
| R-BASKET (sheet) | Basket | Review multi-item sale | Record sale ₦X | Lines with steppers, total, payment method | B | P1 | M2 |
| R-QTY (sheet) | Quantity | Quantity, unit, price override | Add / Update | Stepper, unit switch, price, stock-after | B | P1 | M2 |
| R-SALES | Sales history | Review recorded sales | — | Period switcher, totals line, sales list (pending markers) | B | P1 | M2 |
| R-SALE-DETAIL | Sale detail | Inspect or void a sale | Void sale (destructive secondary) | Items, payment, time, recorded by, sync state | B | P1 | M2 |
| R-RESTOCK | Restock: Suggestions | Recommendations by urgency | Add to restock list | Stock count required group, grouped recommendation panels, still-learning group (attention-only) | B | P2 | M4 |
| R-HOW (sheet) | How was this calculated? | Engine transparency (FR-ENG-21) | Close / Change settings | Inputs table in plain labels | B | P2 | M4 |
| R-RESTOCK-LIST | Restock: List | Shopping list for market or ordering (UX_FLOWS §6.3, proposal) | Mark as bought / *(P3)* Order from suppliers | Items with quantities, ticked state | B | P2 | M4 |
| R-MORE | More | Overflow menu | — | Reports, Sync details, Shop profile, Staff, Settings, Help, Install app, Sign out | A | P1 | M1 |
| R-REPORTS | Reports | Sales summaries and insights | — | Period, revenue/units/count by payment method, week chart, top sellers, slow and dead stock, profit (only with cost data) | B | P1 | M4 |
| R-SYNC | Sync details | Sync status and resolution (UX_FLOWS §7.3) | Sync now | Status, pending, needs attention, storage, version | B | P1 | M3 |
| R-SHOP | Shop profile | Edit shop details (FR-SHOP-01) | Save | Name, type, area, contact, hours | B (queued) | P1 | M1 |
| R-STAFF | Staff *(if Q-5)* | Invite or revoke staff | Invite | Members list and roles | C | P1 | M1 |
| R-SETTINGS | Settings | Restock preferences, notifications, app lock, language, data saver | — | Grouped setting rows | B | P1 | M1/M4 |
| R-HELP | Help | How-to articles, contact support | Contact support | Offline-cached help topics (install, offline, counts, recommendations) | A | P1 | M8 |

### 1.3 Commerce (P3)

| ID | Screen | Purpose | Primary action | Offline | M |
|---|---|---|---|---|---|
| R-MARKET-MATCH | Order from suppliers | Match restock list items to listings, compare prices | Review order | C (cached view A) | M6 |
| R-LISTING-COMPARE (sheet) | Compare offers | Per-base-unit comparison for one item | Choose | C (cached A) | M6 |
| R-SUPPLIER | Supplier profile | Verification, areas, terms, products | — | A (cached) | M6 |
| R-CART-REVIEW | Review order | Grouped by supplier, totals, quote changes | Place n orders | C | M6 |
| R-ORDER-PLACED | Order placed | Confirmation and next steps | View orders | C | M6 |
| R-ORDERS | Orders | Orders list with status | — | A (last known) | M6 |
| R-ORDER-DETAIL | Order detail | Timeline, items, delivery, issue reporting | Confirm what you received (when delivered) | A; receipt is B (queued) | M6 |
| R-RECEIVE-ORDER | Confirm received items | Adjust received quantities | Confirm and update stock | B | M6 |

### 1.4 Key wireframes (390 px reference)

**R-HOME**
```
┌──────────────────────────────────────┐
│ Mama T Stores       ☁↑ 4 waiting to sync│  ← top bar (sync indicator always)
├──────────────────────────────────────┤
│ Sales today                            │
│ ₦48,250                                │  ← display, one hero figure
│ 23 sales · 54 items so far today       │
│                                        │
│ Restock soon                  See all 5│
│ ┃ Indomie Chicken 70g   ⚠ ~2 days left │  ← recommendation panel
│ ┃ 40 packs left · sells ~18 a day      │     (petrol leading rule)
│ ┃ Buy about 140 packs · 3 ctn + 20     │
│ ┃ Brings you to about 10 days of stock │
│ ┃ ▂▄█ Based on 28 days of sales        │
│ ┃ [ Add to restock list ]          ⋮   │
│ (2 more compact panels)                │
│                                        │
│ [Receive stock] [Count stock] [Add product]│
│                                        │
│ This week   ▁ ▃ ▂ ▅ ▃ ▆ █(today)       │
├──────────────────────────────────────┤
│ Home   Stock   (Sell)   Restock   More │  ← bottom nav, Sell emphasised
└──────────────────────────────────────┘
```

**R-SELL**
```
┌──────────────────────────────────────┐
│ Sell                     ☁ Synced  [receipt] History│
│ [[search] Search products              ]     │
│ (All)(Drinks)(Noodles)(Provisions)(Soap)→│ ← category chips
│ ┌──────────┐┌──────────┐┌──────────┐   │
│ │Peak Milk ││Indomie   ││Milo 400g │   │ ← 3 cols at ≥390px
│ │400g    ②││Chicken   ││          │   │   (2 cols at 360–389)
│ │₦850      ││₦250      ││₦2,100    │   │   badge = qty in basket
│ │14 left   ││⚠ 3 left  ││22 left   │   │
│ └──────────┘└──────────┘└──────────┘   │
│ … grid scrolls …                       │
├──────────────────────────────────────┤
│ 2 items · ₦1,700  [Cash ▾] [Record sale]│ ← sticky basket bar (shadow-sm)
├──────────────────────────────────────┤
│ Home   Stock   (Sell)   Restock   More │
└──────────────────────────────────────┘
```

**R-STOCK**
```
┌──────────────────────────────────────┐
│ Stock                       ☁ Offline  │
│ [[search] Search stock          ] [Filter ▾] │
│ 48 products · 3 out of stock · 5 soon  │ ← each part is a tappable filter
├──────────────────────────────────────┤
│ Golden Penny Sugar 500g       0 packs  │
│ ⊗ Out of stock                         │
├──────────────────────────────────────┤
│ Indomie Chicken 70g          40 packs  │
│ ⚠ Restock soon · about 2 days  1 ctn+0 │
├──────────────────────────────────────┤
│ Milo 400g                     22 tins  │
│ About 12 days left                     │
├──────────────────────────────────────┤
│                     [ + Add product ]  │ ← primary, bottom-right inline / sticky
│ Home   Stock   (Sell)   Restock   More │
└──────────────────────────────────────┘
```

**R-PRODUCT**
```
┌──────────────────────────────────────┐
│ ←  Indomie Chicken 70g         ☁↑   ⋮ │
│ ⚠ Restock soon                         │
│ 40 packs                               │ ← display weight number
│ = 1 carton (40 packs)                  │
│ Days left  ████░░░░░░  ~2 of 9 target  │ ← meter
│ ┃ Recommendation panel                 │
│ [Receive]   [Adjust]   [Count]         │
│ Last 14 days  ▂▃▅▄▆▅▇▆▅▇█▆▇█           │
│ History                                │
│  Today 10:41  Sale  −2   ☁↑            │
│  Today 09:12  Sale  −1                 │
│  Wed 4 Dec    Received +80 (2 ctn)     │
│ Details: ₦250/pack · carton = 40 …     │
└──────────────────────────────────────┘
```

**R-SYNC**
```
┌──────────────────────────────────────┐
│ ←  Sync                               │
│ ☁↑ 4 changes waiting to sync          │
│ Saved on this device                   │
│ Last server confirmation today 10:42  │
│ [ Sync now ]   (disabled offline: "Needs internet")│
│ Needs attention (1)                    │
│  ⓘ Sale · 2 × Peak Milk · 10:41       │
│    Product was archived on another phone│
│    [Fix and resend]  [Discard]         │
│ Storage: protected ✓ · 3.2 MB used     │
│ App version 1.0.0                      │
└──────────────────────────────────────┘
```

### 1.5 Retailer responsive behaviour
| Width | Behaviour |
|---|---|
| 360–374 | Sell grid 2 columns. Quick actions wrap to 2+1. Long labels truncate with ellipsis (full name in an accessible label). Sync pill may show icon plus count only ("4"). |
| 375–389 | Sell grid 2 columns (tiles wider). Sync pill shows the full label. |
| 390–430 | Sell grid 3 columns. All labels full. |
| 431–1023 (large phone, tablet) | Phone layout with wider content columns (max 576–768px, centred). Bottom navigation stays. Sell grid 4 columns from 768. |
| ≥ 1024 (desktop) | **Deliberate desktop layout** (validated in the prototype): a fixed light sidebar (240px) replaces the top bar and bottom nav, and holds the wordmark, shop, navigation, sync indicator and prototype tag. Home uses two columns (main plus a 380px secondary column). Stock is list plus a 420px detail pane. Sell is a product grid plus a 380px always-visible basket panel. Restock shows suggestions and the restock list side by side from 1280px (1024–1279px keeps the Suggestions / Restock list tabs, because two columns are too narrow there). More shows sync details inline. Sheets become centred dialogs from 768. |
| Landscape phone | Supported but not optimised. Content scrolls and nothing is clipped. |
| 130% text | Rows grow in height. Numbers never wrap mid-value. The grid may drop to 2 columns at 390. |

---

## 2. Supplier portal (desktop-first, responsive)

| ID | Screen | Purpose | Primary action | Key content | P | M |
|---|---|---|---|---|---|---|
| S-SIGNIN | Sign in | Phone OTP | Send code | — | P3 | M5 |
| S-REGISTER | Register business | Business details (FR-SUP-01) | Submit for review | Sectioned form: business, contact, areas served, optional CAC number | P3 | M5 |
| S-VERIFY-STATUS | Verification status | State and next steps (FR-SUP-02) | Update details (if rejected) | Status pill, timeline, reason | P3 | M5 |
| S-OVERVIEW | Overview | Business at a glance | — | Tiles: new orders, to dispatch, revenue (period), active listings; new orders list; low-availability listings | P4 | M7 |
| S-LISTINGS | Listings | Manage offers (FR-SUP-03) | Add listing | Index table, search, filters (availability, category), bulk bar | P3 | M5 |
| S-LISTING-EDIT | Listing editor (drawer) | Create or edit an offer | Save | Catalogue item, pack, price, min order, availability, stock qty (optional) | P3 | M5 |
| S-BULK | Bulk update | Prices and availability at scale (FR-SUP-04) | Apply changes | Editable grid with old → new, or CSV import with a validation report | P3 | M5 |
| S-CATALOGUE-REQUEST | Request catalogue item | Propose a missing product | Submit | Brand, name, size, image | P3 | M5 |
| S-ORDERS | Orders | Inbox by status (FR-SUP-05) | — | Tabs with counts, index table (shop, area, items, total, placed, status) | P3 | M6 |
| S-ORDER-DETAIL | Order detail | Fulfil an order | Accept / Mark dispatched / Mark delivered | Items, totals, shop and delivery, timeline, reject with reason | P3 | M6 |
| S-ANALYTICS | Sales analytics | Performance (FR-SUP-07) | — | Period, revenue line, orders by status, top products, table view | P4 | M7 |
| S-PROFILE | Business profile | Details and service areas | Save | Form | P3 | M5 |
| S-SETTINGS | Settings | Notifications, account | — | — | P3 | M5 |

**Desktop shell wireframe (supplier and admin share the structure):**
```
┌────────────┬─────────────────────────────────────────────────────────────┐
│ RestockWise│ Orders                                    [ Export ]  ⋯     │ ← page header (64)
│ Supplier   │ Home / Orders                                               │
│            ├─────────────────────────────────────────────────────────────┤
│ ⌂ Overview │ New 4 │ Accepted 7 │ Dispatched 3 │ Completed │ Cancelled    │ ← tabs
│ ▣ Listings │ [[search] Search orders        ] [Area ▾] [Date ▾]                │ ← toolbar
│ ⛟ Orders 4 │ ┌───────────────────────────────────────────────────────────┐ │
│ ▥ Analytics│ │ Shop             Area      Items   Total      Placed  Status│ │
│            │ │ Mama T Stores    Surulere      6  ₦84,500   10:12   ● New │ │
│ ⚙ Settings │ │ …                                                         │ │
│            │ └───────────────────────────────────────────────────────────┘ │
│ ─────────  │ 1–50 of 132                              ‹ Prev   Next ›     │
│ A. Bello ▾ │                                                             │
└────────────┴─────────────────────────────────────────────────────────────┘
  240px ink-900 sidebar         content on canvas, table on white surface
```

**Supplier responsive behaviour:** at `lg+` full sidebar plus table. At `md`, a 64px icon rail. Below `md`, a top bar with a menu drawer; **orders become stacked rows** with the status and total visible, and order actions sit in a sticky bottom bar (suppliers may fulfil from a phone). Bulk grid editing is desktop-only (below `md`, a message suggests a larger screen, and single-listing edits remain available).

---

## 3. Admin dashboard (desktop-first)

| ID | Screen | Purpose | Primary action | Key content | P | M |
|---|---|---|---|---|---|---|
| A-SIGNIN | Sign in + 2FA | Email and second factor (FR-ADM-09) | Continue | — | P4 | M5 |
| A-OVERVIEW | Platform overview | Operational health (FR-ADM-01) | — | Tiles (real counts only: active shops 7d, suppliers by status, orders by status, sync health), work queues (verifications waiting, disputed orders, overdue deliveries), orders trend | P4 | M7 |
| A-RETAILERS | Retailers | Find and manage shops (FR-ADM-02) | — | Index table: shop, area, owner phone (masked), status, last sync, created | P4 | M7 |
| A-RETAILER-DETAIL | Shop detail | Support and oversight | Suspend (reason) | Profile, members, sync health, orders. Inventory only per policy (Q-14). | P4 | M7 |
| A-SUPPLIERS | Suppliers | Manage suppliers | — | Index table with verification status | P4 | M5 |
| A-VERIFY | Verification queue | Review suppliers (FR-ADM-03) | Approve / Reject | Queue plus side drawer with checklist; "Review next" | P4 | M5 |
| A-CATALOGUE | Catalogue | Browse and edit catalogue items | Add item | Index table, image, status | P4 | M5 |
| A-CATALOGUE-QUEUE | Moderation queue | Requested items, duplicates (FR-ADM-04) | Approve / Merge / Reject | Side-by-side comparison | P4 | M5 |
| A-ORDERS | Orders | Monitor and intervene (FR-ADM-05) | — | Filters (status, supplier, area, date, disputed), index table | P4 | M7 |
| A-ORDER-DETAIL | Order detail | Intervention | Cancel / Mark disputed (reason) | Items, parties, timeline, notes | P4 | M7 |
| A-DELIVERIES | Deliveries | Delivery monitoring (FR-ADM-06) | — | Dispatched by age, overdue highlight | P4 | M7 |
| A-REPORTS | Reports | Platform analytics | Export | Period, orders and GMV trend (real data), shops activated, recommendation feedback rates | P4 | M7 |
| A-CONFIG | Configuration | Engine defaults, areas (FR-ADM-07) | Save (reason) | Parameter forms with units and descriptions, version history | P4 | M7 |
| A-AUDIT | Audit log | Accountability (FR-ADM-08) | Export | Filterable, read-only log | P4 | M5 |
| A-ADMINS | Admin users | Roles (Q-19) | Invite admin | Table with roles | P4 | M7 |

**Admin overview layout:**
```
┌ sidebar ┬──────────────────────────────────────────────────────────────┐
│         │ Overview                         Period: [Last 7 days ▾]      │
│         │ ┌──────────┬───────────┬─────────────┬────────────────────┐   │
│         │ │Active    │Suppliers  │Orders       │Sync health          │   │ ← one container,
│         │ │shops (7d)│verified   │placed       │shops with rejected  │   │   divided tiles
│         │ │   —      │   —       │   —         │changes  —           │   │   ("—" until data)
│         │ └──────────┴───────────┴─────────────┴────────────────────┘   │
│         │ Needs action                                                   │
│         │  • Suppliers awaiting verification (n) →                       │
│         │  • Disputed orders (n) →   • Overdue deliveries (n) →          │
│         │ ┌ Orders by status (stacked columns, legend, table view) ┐    │
│         │ └────────────────────────────────────────────────────────┘    │
└─────────┴──────────────────────────────────────────────────────────────┘
```
The values shown as "—" are deliberate. **No figure appears until it is computed from real data.**

**Admin responsive behaviour:** designed at `xl` (1280+). It works at `lg` (1024, tablets landscape) with the same layout and narrower tables (lower-priority columns hidden, with a column-visibility menu). At `md` the sidebar becomes a rail. Below `md`, a read-mostly mobile view (queues and detail pages work; bulk actions and configuration edits are desktop-only, with a message).

---

## 4. Screen count summary

| Area | Screens and sheets | MVP-critical (P1–P2) |
|---|---|---|
| Retailer | 41 (incl. sheets and system screens) | 33 |
| Supplier | 13 | — (P3–P4) |
| Admin | 15 | — (P4) |
