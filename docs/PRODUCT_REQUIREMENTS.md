# RestockWise — Product Requirements

> Status: **Draft v0.2** · Last updated: 2026-12-05
>
> **v0.2 change:** the retailer app is now an **installable Progressive Web App** (Next.js) backed by a **Node.js/Express REST API**, in one pnpm monorepo. Requirements tied to native mobile apps have been replaced with browser and PWA equivalents, PWA requirements have been added (§4.12), browser-compatibility requirements have been added (§9.6), and the three offline categories are now defined (§1.1).
>
> Companion documents: [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md) · [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) · [MVP_ROADMAP.md](./MVP_ROADMAP.md) · [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md) · Design: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md)

---

## 1. Purpose and conventions

This document defines **what** the RestockWise MVP must do. [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) defines **how**. [MVP_ROADMAP.md](./MVP_ROADMAP.md) defines **in what order**.

**Requirement IDs.** `FR-<AREA>-<NN>` for functional requirements and `NFR-<AREA>-<NN>` for non-functional requirements. The roadmap refers to these IDs.

**Priority** (from the brief):
- **P1** Inventory and sales
- **P2** Restock intelligence
- **P3** Commerce
- **P4** Management (supplier and admin)
- **Later**: explicitly outside the MVP

**Offline tag:**
- 🟢 **Offline**: must work fully without connectivity.
- 🟡 **Cached**: shows the last-synced data offline, clearly labelled as such, and is read-only or queued.
- 🔴 **Online**: requires connectivity. The UI must say so and must not pretend otherwise.

### 1.1 Offline categories

These definitions match [TECHNICAL_ARCHITECTURE §6](./TECHNICAL_ARCHITECTURE.md#6-offline-model-three-categories):

| Category | Meaning | Tag |
|---|---|---|
| **A. Offline application availability** | The installed app *opens and navigates* without a network (cached app shell). Last-synced data is visible and labelled. | 🟡 (for cached data) |
| **B. Offline business operations** | Business actions are *completed and durably recorded on the device* without a network, then synced. | 🟢 |
| **C. Online-only operations** | Actions that *require the server at that moment*. They are disabled offline, with an explanation. | 🔴 |

The **supplier portal and admin dashboard are entirely category C** (online-only) in the MVP. Only the retailer PWA is offline-capable.

**Status markers:** `[ASSUMPTION]` means a working assumption that needs confirmation. `[OPEN Q-n]` refers to §10.

---

## 2. Scope summary

### In MVP scope
- Retailer **installable PWA** (Android browsers first): onboarding, shop profile, product catalogue, inventory, sales recording, stock adjustments and counts, low-stock alerts, basic reports, restock recommendations, supplier product browsing, cart, ordering and order tracking.
- Offline-first operation for all P1 and P2 retailer features (categories A and B, §1.1), with reliable sync.
- Supplier portal and admin dashboard as responsive, **online-only** web areas of the same Next.js app.
- Supplier portal: registration, verification status, product and price management, availability, incoming orders and fulfilment status, basic sales view.
- Admin dashboard: retailer and supplier management, verification, product moderation, order and delivery monitoring, basic platform overview, configuration of engine defaults.

### Out of MVP scope (Later)
- Machine-learning demand forecasting. The engine must allow it later (see §5.6).
- Retailer premium analytics or any subscription paywall.
- Customer-credit ledger ("who owes me"). Strong candidate for later; see [OPEN Q-12].
- Retailer financing, lending or BNPL.
- Native mobile apps of any kind (**decided: none**; the PWA is the retailer app).
- iOS/Safari as a supported retailer platform. The PWA may work there but is not tested or optimised for the MVP `[ASSUMPTION, OPEN Q-15]`.
- Barcode scanning (strong candidate for v1.1; see FR-PRD-08).
- USSD or feature-phone access.
- Multi-branch shops (one owner, several locations).
- Native local-language UIs beyond English. The architecture must support localisation from day one ([OPEN Q-8]).

---

## 3. Domain concepts

| Concept | Definition |
|---|---|
| **Shop** | A retail outlet. It is the tenant boundary for retailer data. |
| **Shop member** | A user with a role in a shop: `owner` or `staff` ([OPEN Q-5]). |
| **Product** | An item a shop stocks. It is shop-scoped and may link to a **catalogue item**. |
| **Catalogue item** | A platform-wide canonical product (brand, name, size, optional barcode) used to match shop products with supplier listings ([OPEN Q-7]). |
| **Base unit** | The smallest unit in which a shop sells a product, e.g. one sachet or one 70g pack. All stock is stored in base units. |
| **Pack unit** | A purchase or packaging unit with a conversion factor to base units, e.g. 1 carton = 40 packs. Retailers often buy in cartons and sell in pieces. |
| **Stock movement** | An immutable record that changes stock: sale, restock or purchase, adjustment (damage, expiry, theft, correction), count reconciliation, return, or opening stock. |
| **Stock level** | Derived: the sum of a product's stock movements. It is never edited directly. |
| **Sale** | One customer transaction, with one or more sale lines. Each line produces a `sale` stock movement. |
| **Stock count** | A periodic physical count. The difference from the expected level becomes a reconciliation movement. |
| **Supplier** | A verified wholesaler or distributor. |
| **Supplier listing** | A supplier's offer: catalogue item, pack unit, price, minimum order quantity, availability, service area. |
| **Order** | A retailer's purchase from **one** supplier `[ASSUMPTION: one order per supplier; a multi-supplier cart splits into several orders]`. |
| **Recommendation** | Engine output for a product: status, days of cover, suggested quantity, and an explanation. |

---

## 4. Retailer application — functional requirements

### 4.1 Authentication and onboarding (P1)

| ID | Requirement | Offline |
|---|---|---|
| FR-AUTH-01 | A retailer signs up and logs in with a **Nigerian phone number and one-time code** (SMS; WhatsApp to be evaluated as a channel, [OPEN Q-18]). No password is required for the MVP. | 🔴 |
| FR-AUTH-02 | After the first successful login, the installed PWA stays usable offline. Locally cached identity lets the retailer keep working when the browser is closed, the app is reloaded or connectivity is lost. The server session (HTTP-only cookie) is long-lived with rolling expiry. If it expires while offline, local work continues and the sync queue pauses until the same user signs in again. No data is lost. | 🟢 |
| FR-AUTH-03 | The user can set an optional **app lock PIN** to protect shop data on shared or lost phones. Device biometrics (via WebAuthn) are a later candidate. | 🟢 |
| FR-AUTH-04 | Logout warns if there are **unsynced changes**. It blocks logout or requires explicit confirmation before discarding them. | 🟢 |
| FR-AUTH-05 | Onboarding collects the minimum: shop name, owner name, shop type, area or LGA in Lagos, and optionally an address or landmark. It takes no more than about 2 minutes. | 🔴 (account creation) |
| FR-AUTH-06 | Onboarding offers a **quick-start product list** so retailers don't start from an empty catalogue: pick common products from a curated list ([OPEN Q-7]). | 🟡 |
| FR-AUTH-07 | Onboarding records **opening stock** for chosen products. This can be skipped and done later. | 🟢 |

### 4.2 Shop profile (P1)

| ID | Requirement | Offline |
|---|---|---|
| FR-SHOP-01 | View and edit shop name, type, location, contact phone and business hours. | 🟢 (queued) |
| FR-SHOP-02 | Configure restock preferences: typical days between restocks, default lead time and the low-stock alert style. Defaults are sensible so no configuration is required. | 🟢 |
| FR-SHOP-03 | Manage shop members (invite staff by phone, revoke access) **if staff accounts are in scope** ([OPEN Q-5]). | 🔴 |

### 4.3 Product catalogue (P1)

| ID | Requirement | Offline |
|---|---|---|
| FR-PRD-01 | Add a product with name, base unit, optional pack units (name and conversion factor), selling price per base unit, optional cost price, optional category, optional low-stock threshold. | 🟢 |
| FR-PRD-02 | Search the curated catalogue when adding a product, to reuse a canonical item (consistent naming, enables supplier matching). Falls back to a free-form custom product. | 🟡 |
| FR-PRD-03 | Edit product details. Price changes apply to future sales only. Past sales keep the price recorded at sale time. | 🟢 |
| FR-PRD-04 | Archive a product (soft delete). History is kept and archived products are hidden from selling screens. | 🟢 |
| FR-PRD-05 | Browse and search products by name and category. Search must be fast on low-end devices with at least 1,000 products. | 🟢 |
| FR-PRD-06 | Optionally attach a photo. Photos are compressed on device and upload only when connected. A data-saver setting defers uploads (browsers cannot reliably detect Wi-Fi). | 🟢 capture / 🔴 upload |
| FR-PRD-07 | Prevent obvious duplicates: warn when a new product name closely matches an existing one. | 🟢 |
| FR-PRD-08 | *(Later / v1.1 candidate)* Barcode scanning to add products and record sales. | — |

### 4.4 Inventory management (P1)

| ID | Requirement | Offline |
|---|---|---|
| FR-INV-01 | View current stock for every product in base units, with a pack-unit view where it applies (e.g. "1 carton + 12 packs"). | 🟢 |
| FR-INV-02 | Record a **restock / purchase**: product, quantity (in any defined unit), optional cost, optional supplier name (free text or platform supplier), date. | 🟢 |
| FR-INV-03 | Record a **stock adjustment** with a required reason: damaged, expired, lost or stolen, personal use, correction, other (with note). | 🟢 |
| FR-INV-04 | Perform a **stock count** for one product, several, or a guided full-shop count. The system computes the difference from expected stock and records a reconciliation movement. Retailers must be able to complete this on a busy day. | 🟢 |
| FR-INV-05 | Stock is never edited directly. Every change is a movement with type, quantity, user, device, and occurred-at time. | 🟢 |
| FR-INV-06 | View the **movement history** per product (who, what, when, why). | 🟢 (local) |
| FR-INV-07 | Allow **negative stock** instead of blocking a sale (the sale really happened). Before recording, the app asks for **explicit confirmation**, showing each product's stock now, quantity sold and **resulting negative balance**. On confirmation the sale and the negative balance are recorded as they are (stock is **never clamped to zero** and the sale is **never discarded**), and each product is **flagged for reconciliation** ("needs a stock count") until a count (FR-INV-04) resolves it. Any other change that leaves stock below zero is flagged the same way. While the flag is open the product's restock recommendation is **paused** (FR-ENG-13). *(Decisions 2026-12-05.)* | 🟢 |
| FR-INV-08 | Correct a mistaken entry by **reversal**: a compensating movement that references the original. The original is never deleted. | 🟢 |

### 4.5 Sales recording (P1)

| ID | Requirement | Offline |
|---|---|---|
| FR-SAL-01 | Record a sale quickly: choose a product (search, recent items, or favourites grid), choose quantity with large steppers or a numeric keypad, confirm. **A common single-item sale needs 3 taps or fewer after opening the sell screen.** | 🟢 |
| FR-SAL-02 | Multi-item sale (basket) with a running total in Naira. | 🟢 |
| FR-SAL-03 | Record payment method: cash, transfer, POS, other. Credit ("owe") is [OPEN Q-12]. | 🟢 |
| FR-SAL-04 | Allow a price override for a sale line (bargaining is common), with the actual price recorded. | 🟢 |
| FR-SAL-05 | Undo or void a sale through reversal (FR-INV-08), with a short window for a one-tap undo. | 🟢 |
| FR-SAL-06 | **Alternative capture mode: count-based sales.** A retailer who will not record every sale can do periodic stock counts. The system then infers units sold as `previous count + restocks − adjustments − current count`. Inferred sales are labelled as inferred, and the engine records the data source and adjusts confidence. *This hedges the hypothesis that "retailers will record every sale".* | 🟢 |
| FR-SAL-07 | Clear confirmation feedback after each sale, including stock remaining, and a warning when the item crosses its low-stock threshold. | 🟢 |

### 4.6 Low-stock notifications (P1)

| ID | Requirement | Offline |
|---|---|---|
| FR-NOT-01 | A product is **low** when stock ≤ its reorder point (engine-driven, §5) or, when history is insufficient, ≤ its manual threshold. | 🟢 |
| FR-NOT-02 | In-app low-stock list, sorted by urgency (fewest days of cover first, out-of-stock at the top). | 🟢 |
| FR-NOT-03 | **In-app low-stock digest** shown when the app is opened (works offline): "5 products need restocking". Browsers have no standard way to schedule local notifications while offline, so the product **must not promise offline reminders**. Optionally, a **Web Push** daily digest is sent by the server from synced data, where the browser supports push and the user grants permission (at most one a day by default, configurable). | 🟢 in-app / 🔴 push |
| FR-NOT-04 | **Order status change** alerts via Web Push where supported and permitted, with SMS/WhatsApp as the fallback channel ([OPEN Q-18]), and always visible in-app on next open. | 🔴 |

### 4.7 Sales analytics and reports (P1 basic, P2 for velocity insights)

| ID | Requirement | Offline |
|---|---|---|
| FR-RPT-01 | Sales summary for today, the last 7 days and the last 30 days: revenue (₦), units, number of sales, broken down by payment method. | 🟢 |
| FR-RPT-02 | Top-selling products by units and by revenue for a period. | 🟢 |
| FR-RPT-03 | **Fast-moving and slow-moving products**, based on velocity and days of cover. Includes "dead stock": no sales in N days while stock > 0. | 🟢 |
| FR-RPT-04 | Daily sales trend chart for the selected period. | 🟢 |
| FR-RPT-05 | Estimated gross profit **only when cost prices exist**. Otherwise the gap is stated clearly rather than estimated. | 🟢 |
| FR-RPT-06 | Reports compute from local data and show their **data freshness**: "Includes sales saved on this device" vs. "Includes all synced devices up to 10:42" (relevant when there are several devices). | 🟢 |
| FR-RPT-07 | No metric is shown without real underlying data. Empty states explain what to do to get the insight. | 🟢 |

### 4.8 Shop performance dashboard (home) (P1/P2)

| ID | Requirement | Offline |
|---|---|---|
| FR-HOME-01 | Home screen answers three questions in order of priority. **What needs restocking?** (urgent items) **How am I doing today?** (today's sales so far: total, number of sales, items) **What should I do next?** (top recommendation or a nudge, such as "Count stock for 3 products") | 🟢 |
| FR-HOME-04 | Today's partial sales are **never compared with a previous full day** as if the periods were equivalent, and no percentage or trend arrow is shown for today. A same-time-of-day comparison (e.g. today until 14:00 vs. a typical day until 14:00) may be introduced **only** when reliable sale timestamps exist for the comparison days ([PROTOTYPE.md](./PROTOTYPE.md) V-4). Charts that show today next to full days must mark today as "so far". *(Decision 2026-12-05.)* | 🟢 |
| FR-HOME-02 | Persistent, unobtrusive **sync status** indicator (see FR-SYNC-05). | 🟢 |
| FR-HOME-03 | Primary action ("Record sale") reachable in one tap from home. | 🟢 |

### 4.9 Supplier discovery, cart and checkout (P3)

| ID | Requirement | Offline |
|---|---|---|
| FR-COM-01 | Browse and search supplier listings available to the shop's area: product, pack size, price, minimum order quantity, supplier, delivery estimate. | 🟡 (last-synced copy labelled with time; prices "as of …") |
| FR-COM-02 | **Compare prices** for the same catalogue item across suppliers, normalised per base unit. | 🟡 |
| FR-COM-03 | View supplier profile: name, verification status, areas served, minimum order value, delivery terms, contact. | 🟡 |
| FR-COM-04 | From a recommendation, "Restock this" opens matching listings with the suggested quantity pre-filled and converted to the supplier's pack unit. | 🟡 |
| FR-COM-05 | Add to cart, change quantities, remove items. The cart may be built offline as a draft. | 🟢 (draft) |
| FR-COM-06 | **Checkout requires connectivity.** Before an order is placed, the server re-validates price, availability, minimum order and delivery area, and shows any changes to the retailer for acceptance. | 🔴 |
| FR-COM-07 | A multi-supplier cart is split into one order per supplier, clearly shown before confirmation. | 🔴 |
| FR-COM-08 | Payment per the MVP payment model ([OPEN Q-2]). If online payment is used, an order counts as paid only after **server-side verification** (FR-PAY). | 🔴 |
| FR-COM-09 | Delivery address defaults to the shop location, with a phone number for the delivery contact. | 🔴 |

### 4.10 Order tracking and transaction history (P3)

| ID | Requirement | Offline |
|---|---|---|
| FR-ORD-01 | Order list and detail showing status, a timeline of status changes, items, totals, supplier and delivery info. | 🟡 (last-known status labelled with time) |
| FR-ORD-02 | Order statuses: `placed → accepted | rejected → dispatched → delivered`, plus `cancelled` (rules in §7.2). | — |
| FR-ORD-03 | On delivery, the retailer **confirms receipt** and can adjust received quantities (short or damaged delivery). Confirming creates **restock movements** automatically, so inventory stays accurate without re-entry. | 🟢 (confirmation can be queued offline) |
| FR-ORD-04 | Report an issue with an order (missing items, damaged, wrong item), visible to supplier and admin. | 🔴 |
| FR-ORD-05 | Transaction history combines orders and payment records with dates and amounts. | 🟡 |
| FR-ORD-06 | One-tap **reorder** of a previous order (with re-validation at checkout). | 🔴 |

### 4.11 Synchronisation (P1, cross-cutting)

| ID | Requirement | Offline |
|---|---|---|
| FR-SYNC-01 | Every locally created change is committed to on-device storage (IndexedDB) in one atomic transaction, together with its sync-queue entry, **before** the UI confirms success. Recorded sales must survive browser closure, reloads, lost connectivity and failed sync attempts. | 🟢 |
| FR-SYNC-02 | Changes queue and sync automatically when connectivity returns: on app open, when the browser reports it is online, when the app returns to the foreground, periodically while open, and through Background Sync where the browser supports it. Sync must not depend on Background Sync. A manual "Sync now" is always available. | 🟢 |
| FR-SYNC-03 | Each operation has a **globally unique, client-generated ID**. Retries never create duplicates (idempotency). | 🟢 |
| FR-SYNC-04 | Sync is resumable and batched, and stays efficient on slow or metered connections. | 🟢 |
| FR-SYNC-05 | Sync status is visible, in plain language, with fixed meanings: **"Saved on this device"** = committed to local storage; **"Waiting to sync"** = queued, not yet confirmed by the server; **"Synced"** = only after the server has acknowledged the operation. Local persistence must never be worded as if server sync succeeded. Examples: "12 waiting to sync", "Synced", "Sync problem — tap for details". *(Decision 2026-12-05.)* | 🟢 |
| FR-SYNC-06 | Data that is **local-only / pending** is visually distinguishable from **server-confirmed** data where it matters (orders, payments, multi-device reports). | 🟢 |
| FR-SYNC-07 | Conflicts resolve deterministically without data loss (rules in [TECHNICAL_ARCHITECTURE §9.8](./TECHNICAL_ARCHITECTURE.md#98-how-concurrent-updates-are-resolved)). Valid stock movements are never discarded by conflict resolution. Users are asked to resolve a conflict only when it matters to them (e.g. two devices renamed the same product differently). | 🟢 |
| FR-SYNC-08 | Signing in on a new phone or browser, or after browser data was cleared, restores the shop's **synced** data from the server. Unsynced data that was cleared from a browser cannot be recovered, and the app warns about this in advance (FR-SYNC-11). | 🔴 |
| FR-SYNC-09 | Failed operations are retried automatically with backoff when the failure is temporary. A **Retry now** action is available at any time. | 🟢 |
| FR-SYNC-10 | Operations the server rejects (e.g. validation, lost shop access) are **never silently dropped**. They appear in a **Needs attention** list with a plain reason and options to fix and resubmit, or to discard explicitly (recorded in the audit trail). | 🟢 |
| FR-SYNC-11 | When data has been pending for a long time (default: more than 24 hours), the app shows an escalating reminder that the data is saved only on this device. Logout with pending changes is blocked unless the user explicitly confirms the consequences. | 🟢 |
| FR-SYNC-12 | Clear **online/offline indicator** in the retailer app at all times. Online-only actions are visibly disabled offline, with the reason given. | 🟢 |

### 4.12 Progressive Web App (P1, cross-cutting)

| ID | Requirement | Offline |
|---|---|---|
| FR-PWA-01 | A valid **web app manifest**: name, short name, start URL (retailer home), scope, standalone display, theme and background colours, and an optional "Record sale" shortcut. | — |
| FR-PWA-02 | **App icons** at the sizes browsers require (including 192 and 512 px), with maskable and monochrome variants for Android launchers. | — |
| FR-PWA-03 | **Installable** on Android through supported browsers. On Chromium browsers, the app shows its own install invitation at a meaningful moment (e.g. after the first recorded sale), not on first visit. On browsers without an install prompt, it shows illustrated "Add to Home screen" instructions. When installed it launches standalone, with no browser UI. | — |
| FR-PWA-04 | A **service worker** precaches the retailer app shell so the installed app opens and navigates offline (category A). It never caches business API responses as if they were current data. | 🟢 |
| FR-PWA-05 | **Offline application shell**: every retailer route loads offline. An unknown or uncached route shows a branded offline page with a way back to the home screen. | 🟢 |
| FR-PWA-06 | **Persistent IndexedDB storage** holds products, stock movements, sales, the sync queue and cached reference data. The app requests persistent storage (NFR-OFF-05). | 🟢 |
| FR-PWA-07 | **App updates**: a new version downloads in the background and the user is invited to reload. An update never interrupts a sale in progress, and updating never loses pending data. | 🟢 |
| FR-PWA-08 | Feature detection, not browser detection, decides whether to use Background Sync, push and the install prompt. Unsupported features fall back gracefully (NFR-COMPAT-04). | — |

PWA requirements that are covered elsewhere: offline sales (FR-SAL-*), offline adjustments (FR-INV-*), local inventory visibility (FR-INV-01), pending sync indicators (FR-SYNC-05/06), automatic sync (FR-SYNC-02), manual retry (FR-SYNC-09), conflict handling (FR-SYNC-07/10), online/offline indicator (FR-SYNC-12).

---

## 5. Restock Intelligence Engine — requirements (P2)

### 5.1 Inputs
- Sale movements (recorded) and inferred sales (count-based, FR-SAL-06), each tagged with its source.
- Current stock level and stock history, used to detect **days when the product was out of stock**.
- Product pack units, **only when the retailer has recorded them**, to show an optional pack equivalent (e.g. "= 1 carton + 4 tins"). Packaging is never assumed or invented, and it is **not** used to round suggestions.
- Shop restock preferences (review period, default lead time).
- Supplier lead time and minimum order quantity, when a supplier listing is linked (P3).
- Open orders not yet received (on-order quantity), when commerce is live.

### 5.2 Calculations (v1, deterministic)

All parameters are **configurable** platform defaults, overridable per shop, and some per product. The values below are **proposed starting defaults**, to be tuned during the pilot.

| ID | Calculation | Definition |
|---|---|---|
| FR-ENG-01 | **Average daily sales (ADS)** | Units sold over a lookback window (default **28 days**, minimum 7) ÷ number of **in-stock days** in that window. Days when the product was out of stock are excluded so that stockouts do not look like zero demand. A recency-weighted variant (e.g. last 7 days weighted higher) may be enabled by configuration. |
| FR-ENG-02 | **Days of cover** | `current stock ÷ ADS`. "Out of stock" when stock ≤ 0. "Not selling" when ADS = 0. |
| FR-ENG-03 | **Safety stock** | `ADS × safety days` (default **2 days**). Statistical safety stock (based on demand variance) is deferred until data volume supports it. |
| FR-ENG-04 | **Reorder point** | `ADS × lead time days + safety stock`. Lead time comes from the linked supplier, else the shop default (default **1 day**, i.e. a market trip). |
| FR-ENG-05 | **Target stock** | `ADS × (lead time + review period) + safety stock`, where the review period is the retailer's typical days between restocks (default **7 days**). |
| FR-ENG-06 | **Suggested quantity** | `max(0, target stock − max(0, current stock) − on-order quantity)`, rounded up to a **whole base unit only**, and shown in **individual stock units** ("Buy about 44 tins"). It is **not** automatically rounded up to cartons or other packs, because retailers do not always buy whole packs. When pack data exists, the pack equivalent may be shown as information beside it. The quantity stays editable on the restock list. A supplier's pack size or minimum order quantity (P3) is shown at ordering time for the retailer to choose, not applied silently. *(Decision 2026-12-05; replaces the earlier "rounded up to the purchase pack unit" rule.)* |
| FR-ENG-07 | **Velocity class** | Fast, medium, slow or dead, based on the product's ADS relative to the shop's other products (e.g. percentile bands) plus a dead-stock rule (no sales in N days with stock > 0). Thresholds are configurable. |
| FR-ENG-08 | **Trend comparison** | Last 7 days vs. the previous 7 or 28 days, so the explanation can say "selling faster than usual". |

### 5.3 Data sufficiency and confidence

| ID | Requirement |
|---|---|
| FR-ENG-10 | Each recommendation has a **confidence level** (`low`, `medium`, `high`) based on days of history, number of sales events and the share of inferred vs. recorded data. |
| FR-ENG-11 | Below the minimum history (default: fewer than **7 in-stock days** or fewer than **3 sale events**), the engine does **not** produce a velocity-based estimate **or a suggested quantity**. The product shows a **"Still learning" / "Not enough sales data"** state that explains why ("Only 4 days of sales recorded. RestockWise needs at least 7 days to estimate how fast this sells."). Low-stock status may still come from the manual threshold, labelled as such. The retailer can **add the product to the restock list manually** with a quantity they choose. On the Restock screen, the still-learning group lists **only products that also need attention** (out of stock, below their manual threshold, or otherwise flagged); still-learning products with healthy stock are reachable through Stock search and the manual add picker but do not appear there. No sales history or recommendation is ever fabricated. *(Decisions 2026-12-05.)* |
| FR-ENG-13 | **Unreconciled stock.** When a product's balance is negative, or a stock discrepancy on it is unresolved (FR-INV-07), the engine produces **no suggested quantity** and no days-left estimate. The negative quantity is **not** added to the recommendation, and stock is **not** adjusted to make one appear. The product shows **"Stock count required"** with an explanation that the balance is negative or unreconciled and must be counted. Receiving stock does not clear this state; only a count (or reversing the sale that caused it) does. After the count, the recommendation is recalculated from the corrected balance, consistently on Home, Stock and Restock. *(Decision 2026-12-05.)* |
| FR-ENG-12 | Seasonal adjustments (festive periods, school terms, Ramadan and so on) are **not** applied in v1. The engine interface must allow a future seasonal or ML adjustment layer (§5.6). |

### 5.4 Explanations

| ID | Requirement |
|---|---|
| FR-ENG-20 | Every recommendation includes a short plain-language explanation built from its actual inputs, for example: *"You sold about 18 packs a day over the last 14 days. You have 40 packs left, so you may run out in about 2 days. Restocking takes about 1 day. We suggest about 140 packs to cover your usual 7 days between restocks plus 2 spare days."* (Quantities are in individual units, FR-ENG-06.) |
| FR-ENG-21 | A "How was this calculated?" view shows the inputs: window, units sold, in-stock days, ADS, current stock, lead time, safety stock, target stock, and states that the result is in single units and not rounded to packs. |
| FR-ENG-22 | Language is hedged in proportion to confidence ("may run out in about", never "will run out on"). |
| FR-ENG-23 | Explanation templates support localisation. |

### 5.5 Behaviour

| ID | Requirement | Offline |
|---|---|---|
| FR-ENG-30 | Recommendations compute **in the browser** from local data and are available offline. | 🟢 |
| FR-ENG-31 | Recommendations recompute after relevant changes (sale, restock, count) and on a daily schedule. | 🟢 |
| FR-ENG-32 | The retailer can dismiss or snooze a recommendation, or mark it as acted on. This feedback is stored for later evaluation of engine accuracy. | 🟢 |
| FR-ENG-33 | The same engine version and parameters must produce identical outputs on device and server for the same inputs. One shared TypeScript package, verified with shared test vectors. | — |

### 5.6 Extensibility
- The engine is a pure function: `(inputs, parameters, engineVersion) → recommendation + explanation data`. It is versioned, and every stored or logged recommendation records the engine version and parameters used.
- Recommendations and retailer feedback (FR-ENG-32) are retained as the future evaluation and training set for ML models, subject to privacy terms ([OPEN Q-14]).

---

## 6. Supplier portal — functional requirements (P4, with an early slice for P3)

| ID | Requirement |
|---|---|
| FR-SUP-01 | Supplier registration: business name, contact person, phone, email, business address, areas served, optional CAC registration number ([OPEN Q-10]). |
| FR-SUP-02 | Verification status (`pending`, `verified`, `rejected`, `suspended`) is visible to the supplier. Only verified suppliers' listings are shown to retailers. |
| FR-SUP-03 | Manage listings: map to a catalogue item (or request a new catalogue item, subject to moderation), pack unit, price, minimum order quantity, availability (`in stock`, `limited`, `out of stock`), and optional stock quantity ([OPEN Q-11]: live inventory is not assumed). |
| FR-SUP-04 | Bulk price and availability update (e.g. CSV import or an editable table), because suppliers change prices often. |
| FR-SUP-05 | Incoming orders: accept or reject (with reason), mark dispatched, mark delivered. |
| FR-SUP-06 | Order notifications by email and/or SMS/WhatsApp ([OPEN Q-18]). |
| FR-SUP-07 | Basic sales performance: orders, revenue and top products by period. Aggregated **demand signals** (e.g. how many shops in an area are low on an item) are **Later** and need a privacy review ([OPEN Q-14]). |
| FR-SUP-08 | Multiple users per supplier with roles (`owner`, `staff`) — **Later** unless confirmed for MVP. |

---

## 7. Administration dashboard — functional requirements (P4, with an early slice for P3)

### 7.1 Features

| ID | Requirement |
|---|---|
| FR-ADM-01 | Platform overview: counts of shops, active shops, suppliers, orders by status, sync health. These are computed from real data only. |
| FR-ADM-02 | Retailer management: search and view shops, status (active or suspended), basic usage. Admins see retailer inventory data only where an operational purpose and policy allow it ([OPEN Q-14]). |
| FR-ADM-03 | Supplier management and **verification workflow** (review submitted details, approve or reject with reason, suspend). |
| FR-ADM-04 | Catalogue moderation: approve or merge catalogue items requested by suppliers, fix names, sizes and images. |
| FR-ADM-05 | Order management: view, filter and intervene (cancel or mark disputed) with a required reason. |
| FR-ADM-06 | Delivery monitoring: orders by delivery status and overdue deliveries ([OPEN Q-3]: depends on delivery model). |
| FR-ADM-07 | Platform configuration: engine default parameters, supported areas, notification settings. |
| FR-ADM-08 | **Every admin write action is audit-logged** (who, what, when, before/after, reason). |
| FR-ADM-09 | Admin access needs strong authentication (e.g. email plus a second factor) and least-privilege roles, e.g. `support`, `operations`, `superadmin` ([OPEN Q-19]). |

### 7.2 Order state rules (proposed)

| From | To | Who | Condition |
|---|---|---|---|
| — | `placed` | Retailer | Server validation passed (and payment verified, if prepaid) |
| `placed` | `accepted` / `rejected` | Supplier | Rejection requires a reason |
| `placed` | `cancelled` | Retailer | Before acceptance |
| `accepted` | `dispatched` | Supplier | — |
| `accepted` | `cancelled` | Supplier / Admin | Reason required. Refund flow if prepaid ([OPEN Q-2]). |
| `dispatched` | `delivered` | Supplier (or delivery agent), confirmed by retailer | Retailer receipt confirmation (FR-ORD-03) finalises it |
| any active | `disputed` | Retailer / Admin | Issue reported |

Every transition is recorded as an immutable order event.

---

## 8. Payments (P3) — requirements, pending the payment model

| ID | Requirement |
|---|---|
| FR-PAY-01 | The MVP payment model is **not decided** ([OPEN Q-2]). Candidates: pay on delivery (cash or transfer to the supplier), prepaid via a licensed gateway (e.g. Paystack or Flutterwave), or a mix. |
| FR-PAY-02 | If online payment is used, payment confirmation comes **only** from server-side verification (gateway webhook with signature check plus a verify-transaction API call). A client-reported success is never trusted. |
| FR-PAY-03 | RestockWise never stores card numbers or bank credentials. Card handling happens entirely in the gateway's hosted or SDK flow. |
| FR-PAY-04 | Payments are idempotent: a duplicate webhook or retried confirmation never double-credits. |
| FR-PAY-05 | Whether RestockWise **holds funds** (collects then pays out to suppliers) must be decided with legal advice, because it may carry regulatory obligations. Gateway split or subaccount settlement is the preferred way to avoid holding funds ([OPEN Q-4]). |

---

## 9. Non-functional requirements

### 9.1 Offline and data integrity
| ID | Requirement |
|---|---|
| NFR-OFF-01 | All 🟢 features work with no connectivity indefinitely. The local queue must hold at least 30 days of typical activity. |
| NFR-OFF-02 | **Zero tolerance for duplicate stock movements** caused by retries or sync. This is enforced by server idempotency and covered by automated tests. |
| NFR-OFF-03 | No data loss on browser or tab close, reload, crash, battery death or OS process termination mid-write (transactional IndexedDB writes). |
| NFR-OFF-04 | Stock levels on device and server converge to the same value once all operations are synced. Neither side ever overwrites the other's movements with a balance. |
| NFR-OFF-05 | The app requests persistent browser storage and shows storage status. Where persistence is not granted, it compensates with prompt syncing and visible unsynced-data warnings (eviction risk: [TECHNICAL_ARCHITECTURE §7.4](./TECHNICAL_ARCHITECTURE.md#74-storage-durability)). |
| NFR-OFF-06 | Only one sync runner is active at a time across open tabs and the service worker. |

### 9.2 Performance and device constraints
| ID | Requirement |
|---|---|
| NFR-PERF-01 | Target devices: entry-level Android phones running current Chrome or Samsung Internet. Proposed reference device: **2 GB RAM, Android 8.0+** `[ASSUMPTION — confirm with field research, OPEN Q-16]`. |
| NFR-PERF-02 | Small first-load and update cost: retailer route initial JavaScript budget of about **200 KB gzipped** `[ASSUMPTION — confirm at M1]`, enforced in CI. Service worker precache is kept lean and updates are incremental. |
| NFR-PERF-03 | Recording a sale completes in under 300 ms on target devices (local write plus UI confirmation). |
| NFR-PERF-04 | Cold start to usable home screen in under 3 seconds on target devices. |
| NFR-PERF-05 | Sync payloads are compact and incremental. No full re-download after the initial sync. Images are lazy-loaded and cached. |
| NFR-PERF-06 | Battery-conscious background sync (OS-scheduled work, no constant polling). |

### 9.3 Security and privacy
| ID | Requirement |
|---|---|
| NFR-SEC-01 | **Tenant isolation**: a user can only read or write data of shops (or suppliers) they belong to. This is enforced **server-side in the API** on every request (membership-based tenant scoping in a mandatory data-access layer), never by the frontend alone, and covered by automated cross-tenant tests. Supabase's auto-generated Data API must be locked down. Database row-level security is optional defence-in-depth ([TECHNICAL_ARCHITECTURE D-18](./TECHNICAL_ARCHITECTURE.md#16-decision-register)). |
| NFR-SEC-02 | Sessions use **HTTP-only, Secure, SameSite cookies**, unreadable by JavaScript. No auth tokens in localStorage, IndexedDB or logs. Sessions are server-side, revocable and rotated. State-changing requests are protected against CSRF. |
| NFR-SEC-03 | All traffic over TLS. No secrets embedded in the mobile app beyond public client keys designed to be public. |
| NFR-SEC-04 | Privileged operations (order state changes, payment verification, admin actions) run server-side with explicit authorisation checks. |
| NFR-SEC-05 | Audit trail: stock movements are immutable. Order and payment events are append-only. Admin actions are audit-logged. |
| NFR-SEC-06 | Compliance with the **Nigeria Data Protection Act 2023** and related guidance. Privacy policy, consent, data-subject rights and data residency to be reviewed with counsel ([OPEN Q-14]). |
| NFR-SEC-07 | OTP abuse protection: rate limits per phone number and IP, plus monitoring of SMS spend. |
| NFR-SEC-08 | Local data protection: optional app-lock PIN (FR-AUTH-03), stored only as a hash. Browser storage is protected by the browser's origin isolation but is not encrypted per app, which is a known limitation ([TECHNICAL_ARCHITECTURE §15, T-16](./TECHNICAL_ARCHITECTURE.md#15-technical-risks-and-limitations)). Remote sign-out revokes server sessions but cannot wipe a device's local data. |

### 9.4 Usability and accessibility
| ID | Requirement |
|---|---|
| NFR-UX-01 | Touch targets at least 48×48 CSS px. Primary actions at least 56 CSS px tall. |
| NFR-UX-02 | Text contrast meets WCAG 2.1 AA. Designs must stay readable in bright sunlight. |
| NFR-UX-03 | Status is never conveyed by colour alone (always icon plus label). |
| NFR-UX-04 | All copy is plain language at a low reading level. Currency is formatted as ₦ with thousands separators. Quantities appear in the units the retailer uses. |
| NFR-UX-05 | All user-facing strings are externalised for localisation from day one. |
| NFR-UX-06 | Supports system font scaling up to 130% without broken layouts. |

### 9.5 Reliability and operations
| ID | Requirement |
|---|---|
| NFR-OPS-01 | Crash and error reporting on mobile and web, with no personal data in reports. |
| NFR-OPS-02 | Daily automated database backups with a tested restore procedure. |
| NFR-OPS-03 | Schema migrations are versioned and reviewed. Mobile local-schema migrations are tested across app versions. |
| NFR-OPS-04 | The API supports at least the previous sync protocol version, because installed PWAs may run an older cached build until they update. A service-worker update prompt and an `upgrade_required` response provide a forced-update path. |
| NFR-OPS-05 | Infrastructure cost stays appropriate for an early-stage startup: managed services on free or low tiers until usage justifies upgrades. |

### 9.6 Browser compatibility
| ID | Requirement |
|---|---|
| NFR-COMPAT-01 | **Fully supported** for retailers: current and recent Chrome for Android and Samsung Internet. |
| NFR-COMPAT-02 | **Supported with fallbacks:** Firefox for Android (no Background Sync; manual install from the menu). |
| NFR-COMPAT-03 | **Unsupported for retailer use:** in-app browsers (e.g. links opened inside social or messaging apps) and Opera Mini extreme mode. The app detects these where possible and asks the user to open it in Chrome. |
| NFR-COMPAT-04 | The product never claims capabilities that the user's browser lacks (Background Sync, push, install prompt). Every such feature has a fallback ([TECHNICAL_ARCHITECTURE §7.6](./TECHNICAL_ARCHITECTURE.md#76-fallbacks-for-uneven-browser-support)). |
| NFR-COMPAT-05 | Supplier and admin web areas support current desktop versions of Chrome, Edge, Firefox and Safari, and are responsive down to mobile widths. |

### 9.7 Content integrity
| ID | Requirement |
|---|---|
| NFR-CON-01 | No fabricated metrics, testimonials, customer names or pilot results in any product surface, marketing page, demo or seed data shown to external audiences. Demo data must be clearly labelled as demo. |
| NFR-CON-02 | Unverified market statistics are not displayed. |

---

## 10. Open questions

These need answers from the business before or during development. The roadmap shows **which milestone each one blocks**.

| # | Question | Why it matters | Blocks |
|---|---|---|---|
| Q-1 | What is the development team's size and composition (frontend, backend, design)? The stack itself is decided. | Timeline, parallelisation of web and API work | M0 |
| Q-2 | MVP payment model: pay on delivery, prepaid online, bank transfer, or a mix? | Payments scope, gateway integration, refunds | M6 |
| Q-3 | Who delivers orders: suppliers' own logistics, RestockWise-operated, or a third-party logistics partner? Which Lagos zones first? | Delivery tracking scope, admin delivery monitoring, order status ownership | M6 |
| Q-4 | Marketplace (commission) or merchant of record (buy and resell)? Will RestockWise ever hold customer funds? | Payments architecture, tax/VAT, regulatory and legal exposure | M6 |
| Q-5 | Do shops need multiple users or devices (owner plus attendants) in the MVP? Should staff be restricted (e.g. no cost prices, no deleting)? | Roles, permissions, multi-device sync testing | M1/M3 |
| Q-6 | Are retailers expected to record every sale, or is count-based tracking acceptable as a first-class mode? | Engine confidence logic, onboarding, UX emphasis | M2/M4 |
| Q-7 | Who curates the master product catalogue and quick-start list? Is there a source dataset (distributor price lists, barcodes)? | Onboarding speed, supplier matching, price comparison | M2/M5 |
| Q-8 | Which languages are required and when (English, Nigerian Pidgin, Yoruba, Hausa, Igbo)? | Copywriting, translation budget, layout testing | M2 (string infrastructure only) |
| Q-9 | Pilot definition: number of shops, which areas, which suppliers, duration, success criteria, and how stockouts will be measured at baseline | Readiness bar, analytics instrumentation, hypothesis testing | M8 |
| Q-10 | Supplier verification criteria (CAC registration, physical visit, references, bank account verification)? | Supplier onboarding and admin workflow | M5 |
| Q-11 | Will suppliers maintain availability flags only, or real stock quantities? | Listing model, checkout validation | M5 |
| Q-12 | Is a customer-credit ledger ("who owes me") needed for the MVP? It is a common informal-retail need. | Sales model, payment methods | M2 (scope decision) |
| Q-13 | Should cost prices and gross profit be part of the MVP, given retailers may not know them reliably? | Product form, reports | M2 |
| Q-14 | Data protection and use: NDPA compliance plan, data residency expectations, and whether aggregated retailer data may be shown to suppliers or used for training models | Hosting region, consent copy, supplier demand features | M0 (hosting), M5/M7 |
| Q-15 | Should iOS Safari be a tested, supported retailer platform in the MVP, or Android browsers only? (iOS has no Background Sync, different install flow and storage-eviction behaviour.) | Testing scope, fallback work | M0 |
| Q-16 | What Android versions, browsers (Chrome, Samsung Internet, Opera, others) and device specs do target retailers actually use (needs field data)? | Supported-browser baseline, performance budget | M0 |
| Q-17 | Do existing brand assets exist (name usage rights, logo, colours)? | Design direction finalisation | M0 |
| Q-18 | OTP and notification channels: SMS, WhatsApp, or both? Budget for messaging? | Auth provider choice, cost model | M1 |
| Q-19 | Admin team size and roles; who can verify suppliers, cancel orders, see retailer data? | Admin RBAC | M7 |
| Q-20 | VAT and tax treatment on platform orders and commissions? | Order totals, invoices | M6 |
| Q-21 | Approve the **restock list** concept: a persistent offline shopping list fed by recommendations, used for market trips ("Mark as bought" pre-fills Receive stock) and later turned into supplier orders ([UX_FLOWS §6.3](./UX_FLOWS.md#63-restock-list-proposal-needs-approval))? | Restock tab structure, cart model | M4 |

## Decisions of 2026-12-05 (prototype review)

The prototype reviews settled the rules marked *(Decision 2026-12-05)* above: unit-level suggested quantities (FR-ENG-06), the still-learning state and its attention-only filter (FR-ENG-11), paused recommendations while a stock count is required (FR-ENG-13), no partial-vs-full-day comparison on Home (FR-HOME-04), confirmed and flagged negative stock (FR-INV-07), and fixed sync wording (FR-SYNC-05). What the prototype does, what production will do, and what still needs validation with real retailers is tracked in [PROTOTYPE.md](./PROTOTYPE.md).
