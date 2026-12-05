# RestockWise — UX Flows and Interaction Patterns

> Status: **Draft v1.0, proposed for approval** · Last updated: 2026-12-05
>
> How each area works: navigation, key flows, interaction patterns and the offline experience. Visual specs are in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) and [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md). Screen IDs (e.g. `R-HOME`) refer to [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md). Requirement IDs refer to [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md).

---

## 1. Interaction principles

1. **Save first, sync later, and say so.** Every retailer action completes locally and confirms immediately. The UI never waits on the network for business actions (TECHNICAL_ARCHITECTURE §9).
2. **Undo over "Are you sure?".** Reversible actions confirm with a toast plus **Undo**. Confirmation dialogs are kept for irreversible, high-impact actions (COMPONENT_GUIDELINES §7.1).
3. **One primary action per screen**, at the bottom within thumb reach.
4. **Bottom sheets for in-context tasks** (quantity, adjust, payment, filters). Full screens for tasks with their own history (product detail, stock count).
5. **Progressive disclosure.** Required fields first. Optional details (cost price, photo, threshold) are behind "More details".
6. **Online-only actions are visibly unavailable offline**, with the reason, never failing after a tap.
7. **No hidden gestures.** Swipes and long-presses are shortcuts only. Every action is also reachable by tap.
8. **Android back behaves predictably.** Back closes the topmost sheet or dialog first, then navigates back. Sheets push a history entry so the hardware back button works.
9. **Accidental reloads are prevented.** Retailer scroll containers use `overscroll-behavior-y: contain` so pull-to-refresh doesn't reload mid-task. Syncing is automatic, with a manual "Sync now" in Sync details.

---

## 2. Retailer navigation decision

### 2.1 The proposed structure
Home · Inventory · Sales · Restock · More.

### 2.2 Evaluation
| Proposed | Assessment | Change |
|---|---|---|
| Home | Correct. It answers the daily questions. | Keep |
| Inventory | Right destination, wrong word. Nigerian shop owners say "stock", and "Inventory" is long for a 72px nav cell at 360px. | Rename **Stock** |
| Sales | "Sales" reads as a *report*, but the most frequent action in the app is *recording* a sale. The tab should open straight into selling, with history one tap away. | Rename **Sell** (a verb), visually emphasised. History lives inside it. |
| Restock | Correct. It is the differentiator and needs top-level visibility. | Keep |
| More | Correct as an overflow for low-frequency items | Keep |

The count of 5 matches Android guidance (3–5 equal-level destinations). A floating action button was considered and rejected: it would sit over list content, duplicate the Sell tab, and is less predictable for low-literacy users than a labelled tab.

### 2.3 Recommended structure

| Tab | Icon | Opens | Contains |
|---|---|---|---|
| **Home** | `house` | `R-HOME` | Today's sales, restock-soon summary, quick actions, sync attention |
| **Stock** | `package` | `R-STOCK` | Product list, search and filters, product detail, add/edit product, adjust stock, receive stock, stock count |
| **Sell** (emphasised) | `shopping-basket` | `R-SELL` | Sell grid, basket, payment, **Sales history** (header action) and sale detail |
| **Restock** | `package-plus` | `R-RESTOCK` | Recommendations, restock list, *(P3)* suppliers, cart, orders |
| **More** | `menu` | `R-MORE` | Reports, Sync details, shop profile, staff *(if Q-5)*, settings, help, install app, sign out |

**Sync status is not in More.** It is always visible in the top app bar (COMPONENT_GUIDELINES §19). More only holds the full Sync details screen, which is also reachable by tapping the indicator.

---

## 3. First run and onboarding (online)

```
Open link in Chrome ─► R-WELCOME ─► R-PHONE (+234 …) ─► R-OTP (6 digits)
     │                                                    │
     │                         new user ◄─────────────────┴────► returning user ─► restore (R-RESTORE) ─► R-HOME
     ▼
R-SHOP-SETUP (shop name, your name, shop type, area/LGA)  ─► R-QUICKSTART (pick common products)
     ─► R-OPENING-STOCK (optional, skippable: enter counts for picked products)
     ─► R-HOME (first-run state) ─► after first sale: install invitation sheet
```

- **Under 2 minutes** to reach Home (FR-AUTH-05). Every step has one primary action. Back is always available.
- **Quick start:** a searchable checklist of common products grouped by category, with pre-defined pack units (e.g. "Indomie Chicken 70g · carton of 40"). Selections are counted at the bottom ("12 selected · Continue"). Curation is open question Q-7.
- **Opening stock:** a list of the chosen products with a quantity field each (in the retailer's preferred unit). "Skip for now" is a clear secondary action. Skipped products show "Count needed" in Stock.
- **First-run Home** replaces empty sections with guided next steps: "Record your first sale", "Add more products", "Count your stock".
- **Install invitation** appears after the first recorded sale (FR-PWA-03), never during onboarding.
- **Brand moment:** the welcome screen and the "first sale recorded" celebration are the only places saffron illustration appears.

---

## 4. Selling (the critical path)

### 4.1 Fast single-item sale: 2 taps
```
R-SELL (grid) ── tap "Peak Milk 400g" tile ──► basket bar appears:
                                              "1 item · ₦850   [Cash ▾]   [ Record sale ]"
              ── tap "Record sale" ──► local save (<300ms) ─► toast "Sold 1 × Peak Milk 400g · 14 left  [Undo]"
                                                           ─► basket clears, grid stays for the next customer
```
- **Payment method defaults to Cash** (or the shop's last-used method, configurable). It is changed with the chip in the basket bar *before* recording. One tap opens a 3-option sheet: Cash · Transfer · POS.
- Target met: **2 taps** for a common sale (FR-SAL-01 requires ≤ 3).
- A short vibration plus the toast confirm the sale. The toast reports stock left and warns at the threshold: "Sold 1 × Peak Milk · only 3 left" (warning icon).

### 4.2 Multi-item and quantities
- Tap a tile repeatedly to add units (the badge counts up), or tap the badge or long-press to open the **quantity sheet**: stepper, unit switch (packs/cartons), price per unit (editable, for bargaining, FR-SAL-04), and stock-after preview.
- Tap the basket bar's summary ("3 items · ₦2,450") to expand the **basket sheet**: line items with steppers and remove, total, payment method, and [Record sale ₦2,450].

### 4.3 Finding products
- Top of R-SELL: a search field, then category chips (horizontal scroll), then the grid ordered by **Favourites** (pinned by the retailer), then **most sold in the last 14 days** (automatic), then alphabetical.
- Search filters the grid live. If there's no match: "Add 'malt' as a product", which opens a quick-add sheet (name, unit, price) and returns to the sale with the new item in the basket.

### 4.4 Feedback when offline
- Identical speed and flow. The toast's icon is `cloud-upload` and its text says "Sale recorded · Saved on this device. Waiting to sync until you are back online." The sync indicator shows "1 waiting to sync". Online, the toast still says "Saved on this device · waiting to sync": the sale is only called "Synced" after the server acknowledges it (FR-SYNC-05).
- Nothing in the selling flow blocks or warns because of connectivity.

### 4.5 Selling more than the recorded stock (FR-INV-07)
- Tiles show "None left" (or "Below zero") but stay tappable: the sale really happened.
- In the basket, an over-stock line shows a warning: "Stock shows 6 tins. You can still record this sale after confirming; stock will go to −2 tins and be flagged for a count."
- **Record sale** then opens a confirmation sheet, "Stock will go below zero": for each affected product, *Stock now*, *Selling* and *Stock after* (the negative balance in critical colour). Actions: **Go back** (nothing recorded, basket kept) and **Record sale anyway**.
- On confirmation the sale is recorded in full and stock shows the negative balance. Nothing is clamped to zero and nothing is discarded. The product gets the status "Below zero · count needed", and Home shows an attention banner "1 product needs a stock count".
- **Restock while the flag is open (FR-ENG-13):** the product shows **"Stock count required · balance −2 tins"** everywhere. Restock lists it in a **Stock count required** group at the top with the explanation "The recorded balance is negative, so it can't be used to work out how much to buy. Count what you have to get a reliable restock suggestion." and a **Count stock** button. No quantity is suggested; Home shows "Count first" in place of a quantity. Receiving stock does not clear the state ("A stock discrepancy on this product hasn't been reconciled yet.").
- **Reconciliation:** product detail shows "Stock count required" with what happened, "Restock suggestions are paused until you do." and **Count now**. The count sheet (also opened from Restock) takes the counted quantity, shows the correction, and saves a correction movement that resolves the flag. The recommendation is then recalculated from the counted balance on Home, Stock and Restock. Reversing the sale also resolves it.

### 4.6 Undo, void and history
- **Undo** (toast, 6s) reverses the sale with a reversal movement (FR-SAL-05). No confirmation is needed.
- After the toast: **Sell → History** (`receipt`, header action) → `R-SALES` (today by default, period switcher) → `R-SALE-DETAIL` → "Void sale". A confirmation dialog explains the stock effect, and voiding creates reversal movements.
- Pending (unsynced) sales show `cloud-upload` in the history list.

### 4.6 Count-based mode (if Q-6 adopts it)
Retailers who don't record every sale do periodic counts (§5.3). Sales are inferred and labelled "Estimated from stock counts" in reports and on recommendations.

---

## 5. Stock management

### 5.1 Receive stock (restock / purchase)
`R-STOCK` → product → "Receive stock" **or** Home quick action "Receive stock" → a multi-product receive screen (`R-RECEIVE`): search or add products, quantity per product in packs/cartons, optional cost and supplier name → [Save]. The toast shows the new stock levels. Works offline (FR-INV-02).

### 5.2 Adjust stock
Product detail → "Adjust" → **adjust sheet**: reason chips (Damaged · Expired · Lost or stolen · Personal use · Correction · Other with a note), direction implied by the reason (Correction asks up or down), quantity stepper, and stock-after preview → [Save adjustment]. A reason is required (FR-INV-03). Undo is available in the toast.

### 5.3 Stock count
- **Single product:** product detail → "Count" → enter the counted quantity → the system shows the difference ("Expected 40 · Counted 36 · 4 packs missing") → [Save count].
- **Guided count** (`R-COUNT`): choose scope (all products / a category / products flagged "count needed") → one product per step, large quantity entry, [Next] → progress "12 of 48" → it can be paused and resumed later (progress is saved locally) → summary of differences → [Finish count].
- Differences are recorded as count snapshots, never by editing stock (FR-INV-04/05).

### 5.4 Stock list behaviour
- Default sort: **needs attention first** (out of stock, negative, restock soon), then A–Z. Other sorts: name, stock quantity, days left.
- Filters (sheet): category, stock status, "count needed".
- A summary strip above the list (text, not tiles): "48 products · 3 out of stock · 5 restock soon". Each part is a tappable filter.

### 5.5 Product detail (`R-PRODUCT`)
Order of content: name and status pill → **current stock** (`display`-weight number with unit and pack conversion) → days-of-cover meter (if enough data) → the recommendation panel (if one exists) → actions row (Receive · Adjust · Count) → 14-day sales mini-chart → movement history (date, type, quantity, by whom, pending marker) → details (price, cost, units, category, threshold) → [Edit] / Archive.

---

## 6. Restock intelligence

### 6.1 Home summary
"Restock soon" on Home shows the **top 3** recommendations by urgency (out of stock, then fewest days left), each as a compact recommendation panel, plus "See all 5".

### 6.2 Restock tab (`R-RESTOCK`)
- Segmented control at the top: **Suggestions** · **Restock list** · *(P3)* **Orders**.
- **Suggestions:** recommendation panels sorted by urgency, grouped under "Out of stock" / "Running low", with the suggested quantity in **individual units** ("Buy about 44 tins"; an optional pack equivalent "= 1 carton + 4 tins" only when pack data exists). Explanation copy and a confidence line on each (COMPONENT_GUIDELINES §22).
- **Stock count required:** first group, for products with a negative or unreconciled balance (§4.5). No quantity until counted.
- **Still learning · not enough sales data:** a separate group for products below the minimum history **that also need attention** (out of stock, below their manual alert, or otherwise flagged). Still-learning products with healthy stock are not listed here; they remain in Stock search and the manual add picker. Listed products show **no suggested quantity**, a plain reason ("Only 4 days of sales recorded. RestockWise needs at least 7 days…"), any manual low-stock alert status, and **Add to list**, which asks the retailer for the quantity.
- "How was this calculated?" opens a sheet with the inputs table (window, units sold, in-stock days, average per day, stock, lead time, safety days, target stock) in plain labels, a note that the result is in single units and not rounded to packs, plus "Change settings" → restock preferences.
- Actions per suggestion: **Add to restock list** (primary), Change quantity, Snooze 3 days, Dismiss (feedback captured, FR-ENG-32).

### 6.3 Restock list (proposal: needs approval)
A **persistent, offline shopping list** for the next market trip or supplier order:
- Items come from suggestions or are added manually (any product, including still-learning ones), with quantities in **individual stock units**, editable with a stepper. When pack data exists the row shows the equivalent ("= 3 cartons + 20 packs"). The estimated total uses cost prices.
- **Before commerce (P1–P2):** the retailer uses it at the market, ticking items off. "Mark as bought" opens Receive stock pre-filled with the item and quantity, so the stock update needs no re-entry.
- **With commerce (P3):** "Order from suppliers" turns the list into a cart: matched listings with price comparison, per-supplier grouping, then online checkout.
- This replaces a separate "cart" concept for retailers (the cart is the restock list's online stage). It needs product approval because it slightly extends FR-COM-05 (cart draft) and FR-ENG-32 (mark acted on).

---

## 7. Offline and sync experience

### 7.1 Visual states (always in the top app bar)
| State | Looks like | Means for the user |
|---|---|---|
| Synced | `cloud-check` "Synced" (quiet) | The server has acknowledged every change. Shown **only** after server acknowledgement. |
| Offline | `cloud-off` "Offline" (quiet) | You can keep selling. Some things need internet. |
| Waiting to sync | `cloud-upload` "4 waiting to sync" (quiet) | Saved on this device; not yet confirmed by the server. Will sync automatically. |
| Syncing | `refresh-cw` "Syncing…" (info) | Backing up now |
| Not backed up for a long time | `cloud-alert` "12 not backed up" (warning) | Connect to the internet soon |
| Needs attention | `circle-alert` "Needs attention" (warning) | Some changes couldn't be saved to your account. Tap to fix. |
| Sync problem / session expired | `cloud-alert` "Sync problem" or `log-in` "Sign in to sync" (critical) | Backup is stuck. Tap for what to do. |

### 7.2 Connectivity transitions
- **Going offline:** a one-time toast "You're offline. Sales are still saved on this device." Online-only controls switch to their disabled-with-reason state.
- **Coming back online with pending items:** a toast "Back online · syncing 4 changes". The indicator moves Syncing → Synced.
- Toasts are debounced (5s) to avoid noise on flaky connections.

### 7.3 Sync details (`R-SYNC`)
Sections: status summary ("Last backed up today at 10:42") · **[Sync now]** (disabled offline with reason) · Pending (count, age of oldest) · **Needs attention** list · Storage (persistent storage granted/not, space used) · App version · "What happens offline?" help link.

### 7.4 Resolving rejected changes (Needs attention)
Each item shows what it was ("Sale · 2 × Peak Milk 400g · Thu 5 Dec 10:41"), the plain reason ("This product was archived on another phone", "You no longer have access to this shop"), and actions:
- **Fix and resend** (opens the relevant editor pre-filled; resubmits as a new operation linked to the original);
- **Discard**, which requires confirmation ("Discard this sale? It won't count in your records.") and is recorded in the audit trail.
Nothing disappears without the user's explicit action (FR-SYNC-10).

### 7.5 Escalating reminders (FR-SYNC-11)
- More than 24 h pending: warning banner on Home: "12 sales from yesterday are saved only on this device. Connect to the internet so they can sync."
- More than 72 h pending: the banner adds "If browser data is cleared, these sales will be lost."
- **Logout with pending changes:** blocked by default. The dialog explains the risk, and the confirm action is destructive ("Sign out and delete 12 unsynced sales").

### 7.6 Session expired while offline
Work continues. When sync next runs and gets a 401, the indicator shows "Sign in to sync". Tapping opens a re-auth sheet (phone → OTP). After the **same user** signs in, the queue resumes. If a different user signs in, the pending data stays aside with an explanation (TECHNICAL_ARCHITECTURE §9.11).

### 7.7 Unsupported browser, install and update
- **Unsupported browser** (in-app webviews, Opera Mini): a full page reading "Open RestockWise in Chrome", with two illustrated steps and a [Copy link] button.
- **Install:** the invitation sheet after the first sale. On Chromium, [Install] triggers the native prompt. Elsewhere, [Show me how] shows menu steps. Hidden when already installed (standalone display mode).
  - *Prototype (2026-12-05):* the install action lives in **More → Install app** and appears only after the browser fires `beforeinstallprompt`; Home shows one dismissible line instead of a sheet, because the prototype has no first-sale onboarding. iPhone/iPad see Share → Add to Home Screen steps. Installing is never described as enabling offline use. Whether production keeps the after-first-sale sheet is open ([PROTOTYPE.md](./PROTOTYPE.md) V-8).
- **Update:** "New version ready · Reload" banner, deferred while a sale, basket or count is in progress. Pending data is preserved across updates.

### 7.8 Online-only features while offline
| Feature | Offline behaviour |
|---|---|
| Supplier listings | Last-synced listings visible, labelled "Prices as of Tue 3 Dec · may have changed" |
| Order from suppliers / checkout | Button disabled: "Needs internet to place orders. Your list is saved." |
| Order status | Last-known status with "Last updated 10:42" |
| Staff invites, photo upload, sign-in | Disabled with reason (photo upload queues automatically) |

---

## 8. Commerce flows (P3)

```
Restock list ─► "Order from suppliers" (online) ─► R-MARKET-MATCH: each item matched to listings
   (cheapest per base unit highlighted, supplier verification badge, min order, delivery estimate)
 ─► choose supplier per item (default: best price meeting min order) ─► R-CART-REVIEW grouped by supplier
 ─► [Get final prices] → server quote ─► price-change banner if anything changed → accept
 ─► [Place 2 orders] (one per supplier) ─► payment per Q-2 ─► R-ORDER-PLACED confirmation
 ─► R-ORDERS (status pills) ─► R-ORDER-DETAIL timeline
 ─► Delivered ─► [Confirm what you received] (adjust quantities for short or damaged items)
 ─► stock updated automatically (queued offline if needed) ─► toast "Stock updated for 6 products"
```
- **Price comparison** is normalised per base unit ("₦212 per pack"), with the pack price secondary.
- **Price changes** at quote are never silent. Changed lines are flagged and the retailer must accept.
- **Supplier trust signals:** verification badge, areas served, delivery terms. No ratings until real data exists.

---

## 9. Supplier flows (desktop-first, responsive)

| Flow | Steps |
|---|---|
| **Registration and verification** | Sign up (phone OTP) → business details form (sectioned) → submit → `S-VERIFY-STATUS`: "Under review" with what happens next. Listings can be prepared but are hidden until verified. Rejection shows the reason and a [Update details] path. |
| **Manage listings** | `S-LISTINGS` index table (product, pack, price, min order, availability, updated) → row click → `S-LISTING-EDIT` side drawer → save. New listing: search catalogue → select item → pack and price → availability. "Request a new catalogue item" when not found (goes to admin moderation). |
| **Bulk price/availability update** | Select rows → bulk bar [Update prices] → editable grid of the selected rows (inline number fields with old → new preview) → review changes summary → [Apply]. **Or** CSV export → edit → import → validation report (row errors listed) → confirm. |
| **Process incoming orders** | `S-ORDERS` tabs: New · Accepted · Dispatched · Completed · Cancelled. New-order count shown in the sidebar. Order detail → [Accept] or [Reject] (reason required) → [Mark dispatched] → [Mark delivered]. The retailer confirms receipt and the order completes. Keyboard: `A` accept / `R` reject on a focused order (desktop, with visible hints). |
| **Analytics** | `S-ANALYTICS`: period selector → revenue line chart, orders by status (stacked columns), top products (ranked bars), with a table view. All from real orders. "No orders in this period" when empty. |

---

## 10. Admin flows (desktop-first)

| Flow | Steps |
|---|---|
| **Supplier verification** | `A-VERIFY` queue (oldest first) → row opens the side drawer with submitted details and a checklist (criteria per Q-10) → [Approve] / [Reject] (reason required) / [Request changes] → audit-logged → next item auto-loads ("Review next"). |
| **Catalogue moderation** | `A-CATALOGUE-QUEUE`: requested items → compare with similar existing items (duplicates suggested) → [Approve] / [Merge into…] / [Edit and approve] / [Reject]. |
| **Order intervention** | `A-ORDERS` filters (status, supplier, area, date, disputed) → detail → [Cancel order] / [Mark disputed] / [Add note], each with a reason → timeline updated → both parties notified. |
| **Deliveries** | `A-DELIVERIES`: dispatched orders by age, highlighting **overdue** against the expected window (definition depends on Q-3). |
| **Retailer management** | `A-RETAILERS` → shop detail: profile, status, members, sync health (last sync, pending/rejected counts), order history. Inventory data is visible only where policy allows (Q-14). [Suspend] with reason. |
| **Configuration** | `A-CONFIG`: engine defaults (lookback window, safety days, default lead time, review period) with descriptions and units, supported areas. Changes require a reason and show the effective date. Versioned. |
| **Audit log** | `A-AUDIT`: filter by actor, action, entity, date. Each entry: who, what, when, before → after, reason. Read-only. |

---

## 11. Home dashboard composition (`R-HOME`)

Content order, top to bottom. It answers your four questions, with sync visible at all times:

1. **Top app bar:** shop name · **sync indicator** (*"Are there unsynchronised transactions?"* is answered on every screen, not only Home).
2. **Attention banner** (only when needed, highest priority only): needs attention, long-pending data, or an update.
3. **Today's sales** (*"How much did I sell today?"*): `display` hero figure, then one line: "23 sales · 54 items so far today". **No comparison, percentage or trend** against previous days, because today is partial (FR-HOME-04). A same-time-of-day comparison may be added later only when reliable sale timestamps exist. Tap → Sales history.
4. **Restock soon** (*"What is running low?"* and *"What should I restock?"*): top 3 recommendation panels with suggested quantities. If more than 3: "See all 5". If none: "Nothing needs restocking now". If learning: the learning panel.
5. **Out of stock** (only if any are not already shown above): a compact list (max 3) with "See all".
6. **Quick actions:** Receive stock · Count stock · Add product, as a 3-across row of labelled buttons (not tiles with numbers).
7. **This week:** a small column chart, only when there are ≥ 2 days of data. Completed days are solid bars. Today is a **dashed outline labelled "So far"** with the caption "Today is still in progress, so its bar is not comparable with full days."

Not on Home: decorative KPIs, percentage changes without context, or tips carousels.

---

## 12. Interaction pattern catalogue

| Pattern | Rule |
|---|---|
| Feedback timing | Local actions confirm within 300ms. Online actions show a loading state after 150ms. Long operations show progress. |
| Toast vs banner vs inline | Toast: transient confirmation (with Undo). Banner: persistent condition. Inline: field- or section-specific error. |
| Lists | Edge-to-edge rows, dividers, tap the row to open. No swipe-only actions. Pending marker on unsynced items. |
| Search | Local and instant on retailer data. Debounced server search on desktop. Always a "no results" next step. |
| Filters | Mobile: bottom sheet with an [Apply] showing the result count ("Show 12 products"). Desktop: filter bar with removable chips; results update live. |
| Numbers entry | Numeric keypad, steppers for small changes, unit switch, conversion preview, money formatting on blur. |
| Destructive actions | Undo when reversible. Specific-verb confirmation when not. A reason when it is audited. |
| Empty states | Explain the value and offer one action (COMPONENT_GUIDELINES §15) |
| Errors | Say what happened, why, and what to do. Keep the user's input. Retry available. |
| Desktop keyboard | `/` focuses search · `Esc` closes overlays · arrow keys in menus and tables · visible focus everywhere. Few single-key shortcuts, shown in tooltips. |
| Help | Contextual "?" (`circle-help`) beside complex concepts (days of cover, confidence). Help explains without jargon. |
| Language | All strings externalised. English first. Layouts tolerate roughly 30% longer translations (Q-8). |
