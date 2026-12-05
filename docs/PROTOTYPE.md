# RestockWise — Retailer UI Prototype

> **Version 0.4 · 5 December 2026.** Status: design prototype for review. Code: `apps/web`.
> Companion documents: [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md) · [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)

This document records what the prototype does, how that differs from the planned production app, and which decisions still need validation with real retailers. Everything in the prototype uses **illustrative sample data**: the shop, products, prices and sales are invented, and brand names imply no partnership.

## 1. Scope

Five retailer screens (Home, Stock, Sell, Restock, More with Sync details, Sales history, Reports and Settings), mobile-first, with a deliberate desktop layout from 1024px (sidebar navigation, persistent side panels). There is no backend, authentication, payment, supplier ordering, barcode scanning or keyboard-first POS. The wordmark is a temporary typographic one.

Run with `pnpm install` then `pnpm dev`. Simulation controls (offline, sync failure, reset sample data) are under **More → Prototype simulation**.

## 2. Decisions of 5 December 2026

Each row separates what the prototype does now, what production is planned to do, and what still needs real-retailer validation (section 3).

| # | Decision | Prototype behaviour | Planned production behaviour | Validate |
|---|---|---|---|---|
| D1 | **Desktop** keeps the sidebar and side-panel layouts; no barcode scanning or keyboard-first POS in this iteration; mobile-first preserved. | Sidebar at ≥ 1024px; Stock list + detail pane; Sell grid + basket panel; Restock suggestions + list side by side; More with inline sync details. | Same layouts. Scanning and keyboard POS remain out of scope until decided. | V-1 |
| D2 | **Restock quantities in individual units**, never auto-rounded to cartons; packaging never invented; list stays editable. | `suggested = ceil(target − max(0, stock))` in base units ("Buy about 44 tins"). A pack equivalent ("= 1 carton + 4 tins") appears only for products with recorded pack data. Restock list quantities are stored and edited in base units (stored data from v1 of the prototype is migrated). | FR-ENG-06 as amended: unit-level quantity from ledger data; pack and supplier minimum-order information shown for the retailer to choose, never applied silently. | V-2 |
| D3 | **Insufficient history** gets no demand-based recommendation; the Restock screen lists still-learning products **only when they also need attention**. | Products with fewer than 7 days of history show "Still learning · no suggested quantity" with the reason and day count, plus any manual alert status. The Restock group shows only those that are out of stock or below their alert (Sunlight Detergent); healthy ones (Power Oil) appear only in Stock search and the manual add picker. "Add to list" opens a quantity picker; the retailer chooses the amount. "Add all to list" only adds estimate-based suggestions. | FR-ENG-11 as amended (7 in-stock days or 3 sale events minimum). | V-3 |
| D4 | **No partial-day vs full-day comparison** on Home. | Home shows today's total, sales and items "so far today" with no comparison. The week chart draws today as a dashed "So far" bar with a caption saying it is not comparable. | FR-HOME-04: same, until reliable timestamps allow a same-time-of-day comparison. | V-4 |
| D5 | **Negative inventory** allowed after explicit confirmation, shown, flagged, never clamped or discarded. | Recording a basket that exceeds stock opens "Stock will go below zero" with stock now, selling and stock after per product. *Go back* records nothing; *Record sale anyway* records the full sale, stock shows e.g. "−2 tins", and an open discrepancy is created. Home shows "N products need a stock count"; product detail shows "Needs a stock count" with **Count now**; saving a count corrects stock and resolves the flag. Reversing the sale also resolves it. Non-sale changes that end below zero are flagged too. | FR-INV-07 as amended; discrepancies feed the guided count (FR-INV-04) and are stored as movements plus a reconciliation flag in the ledger. | V-5 |
| D8 | **No restock recommendation while a count is required.** | A product with a negative balance or an open discrepancy shows "Stock count required" on Home ("Count first" instead of a quantity), Stock and Restock (a top group with **Count stock**). No quantity is suggested, the negative amount is not added back, and stock is not changed to produce a number. Receiving stock does not clear the state. After a count the flag clears and the suggestion is recalculated from the counted balance (e.g. counted 3 tins → "Buy about 47 tins"). | FR-ENG-13. | V-5 |
| D9 | **Responsive Restock.** | Tabs (Suggestions / Restock list) up to 1279px, including the 1024–1279px desktop range; two columns from 1280px. | Same, unless testing shows a usability problem. | V-1 |
| D6 | **Sync wording**: "Saved on this device" (local), "Waiting to sync" (queued), "Synced" (server-acknowledged only). | Toasts say "Saved on this device · waiting to sync". Indicator shows "N waiting to sync". Sync details list each change as "Waiting to sync", "Syncing", "Synced" or "Not synced". **"Synced" here follows a simulated acknowledgement** (a ~2 s timer); nothing is sent anywhere. | FR-SYNC-05 as amended: "Synced" only after the API acknowledges the operation by its idempotency key. | V-6 |
| D7 | **Wordmark** stays typographic and temporary. | Text "RestockWise" with a small saffron bar. | A real identity is a later, separate piece of work. | — |

## 2a. Installation (PWA)

| | Prototype | Planned production |
|---|---|---|
| Manifest | `apps/web/src/app/manifest.ts`, served at `/manifest.webmanifest` (`application/manifest+json`) and linked from every page. `name`/`short_name` RestockWise, `id` `/`, `start_url` `/home`, `scope` `/`, `display` `standalone`, `background_color` `#F6F5F1`, `theme_color` `#FFFFFF`, shortcuts to Sell and the Restock list. | Same manifest (FR-PWA-01). |
| Icons | Generated from the temporary typographic identity (white IBM Plex "R" and saffron bar on petrol-600) by `apps/web/scripts/generate-icons.mjs`: `/icons/icon-192.png`, `/icons/icon-512.png` (purpose `any`), `/icons/maskable-192.png`, `/icons/maskable-512.png` (purpose `maskable`, content inside the 80% safe zone), `/apple-icon.png` (180, iOS) and `/icon.png` (64, browser tab). | Replaced when a real identity exists. |
| Install action | A pre-hydration inline script captures Chromium's `beforeinstallprompt` (and suppresses the browser's own mini-infobar). **More → Install app** shows an *Install app* button only while a captured event exists, calls `prompt()` only on tap, handles *accepted* and *dismissed*, and listens for `appinstalled`. Home shows one dismissible "Add RestockWise to your home screen" line while installation is available; dismissal is remembered. iPhone/iPad get Share → Add to Home Screen instructions. Other browsers without the event get accurate menu guidance and no button. Running as the installed app shows "You are using the installed app". | Same. |
| Service worker | **None.** Nothing is cached by the prototype. Chromium no longer requires a service worker for installability, and adding one now would risk serving stale deployments. | Offline app availability via Serwist, separately designed and versioned (TECHNICAL_ARCHITECTURE §7). |
| Offline | **Installing does not make the prototype work offline.** The installed app still loads from the network; opened without a connection it shows the browser's offline page. Data stays in localStorage with simulated sync. | Offline operation comes from the service worker plus the Dexie ledger and outbox, not from installation. |

Chromium decides when to fire `beforeinstallprompt` (installability plus its own engagement heuristics), so the in-app button may not appear on the first visit. The browser menu's *Install app* / *Add to Home screen* item is always the fallback.

## 3. Needs real-retailer validation

**Unresolved.** None of the following has been tested with retailers, and no answer is assumed. The prototype only shows one way to do each.

| ID | Question | Why it matters |
|---|---|---|
| V-1 | Do shop owners with a laptop actually use the desktop layout, and do they ask for scanning or keyboard entry? | Decides whether desktop POS features enter scope. |
| V-2 | Are unit-level suggestions ("Buy about 44 tins") easy to act on at the market, or do retailers want the pack equivalent more prominent? Do many products lack pack data? | Copy, layout and whether to prompt for pack sizes. |
| V-3 | Is 7 days of history the right minimum? Do retailers understand "Still learning", and do they add those products manually? Does hiding healthy still-learning products from Restock cause anyone to miss them? | Engine threshold (FR-ENG-11) and trust in suggestions. |
| V-4 | Is "today so far" useful on its own? Would a same-time-of-day comparison help once timestamps are reliable? | Home content (FR-HOME-04). |
| V-5 | Is the negative-stock confirmation clear at the counter without slowing the sale? Do retailers come back and count flagged products, or does pausing the recommendation until a count block them on market day? | Speed of the sale flow vs data accuracy. |
| V-6 | Do retailers understand the difference between "Saved on this device", "Waiting to sync" and "Synced"? Does "device" read better than "phone"? | Trust in offline use. |
| V-7 | Are the sample prices, units and pack sizes realistic for a Lagos provisions store? | They were invented for the prototype. |
| V-8 | Do retailers install the app, and do they understand that installing does not make it work offline? Is the one-line Home suggestion welcome or annoying? | Install promotion and expectations about offline use. |

## 4. What is simulated

| Area | Prototype | Production (planned) |
|---|---|---|
| Data | Static sample products; `avgDaily` and `historyDays` per product stand in for sales history. Today's sales are generated deterministically. | Event ledger of stock movements; average daily sales from in-stock days (FR-ENG-01). |
| Storage | Zustand state persisted to `localStorage` (`restockwise-prototype-v1`, schema version 2). | Dexie/IndexedDB ledger with an outbox, committed atomically before the UI confirms (FR-SYNC-01). |
| Sync | A timer moves operations Waiting → Syncing → Synced, or Not synced when "Simulate sync failure" is on. "Simulate offline" holds them as waiting. | Idempotent batched sync to the API, retries with backoff, Needs-attention list for rejected operations. |
| Restock engine | Fixed parameters (lead 1 day, review 7, safety 2, minimum history 7). Settings are read-only. | Configurable per shop and product. |
| Discrepancies | Stored in browser state; a count resolves them. | Ledger-backed reconciliation flags, multi-device aware. |
| Not built | Authentication, payments, supplier ordering, barcode scanning, real reports, multi-device. | Per roadmap. |

## 5. Verification

### Automated (Playwright, committed)

Tests live in `apps/web/tests/` and run against a production build of the prototype, which Playwright starts on port 3210 (`next build && next start`; set `E2E_PORT` to change it).

```bash
pnpm install                               # installs @playwright/test (dev dependency, pinned 1.63.0)
pnpm exec playwright install chromium      # once per machine, from apps/web, if Chromium 1.63 is not present
pnpm test:e2e                              # from the repo root or apps/web: all projects
pnpm --filter web test:e2e:mobile          # 390px phone project only
pnpm --filter web test:e2e:desktop         # 1440px desktop + responsive layout projects
```

| Project | Viewport | Specs | Covers |
|---|---|---|---|
| `mobile` | 390 × 844 | `navigation`, `sell`, `stock`, `negative-stock`, `restock`, `sync` | Navigation; basket totals, review edits, payment, recording, undo; stock search, filters, detail, adjust with undo, receive; negative-stock confirmation, full sale kept, flags on Home/Stock/Restock, paused recommendation, count and recalculation, receiving does not clear the flag, reversal clears it; unit-level suggestions, still-learning filter, manual quantities, list edit/remove/undo, mark bought/undo, add all; simulated waiting/synced, offline, failure and retry; persistence across reload; reset |
| `desktop` | 1440 × 900 (one test at 1024) | `desktop` | Sidebar navigation, Stock list + detail pane, Sell basket panel, Restock two columns at 1440 and tabs at 1024, negative-stock confirmation from the panel |
| `layout` | 360, 390, 430, 1024, 1280, 1440 | `layout` | Every route: no horizontal overflow, navigation and a heading visible |
| `mobile` | 390 × 844 | `pwa` | Manifest linked and served with required fields; Chromium parses it without errors; every icon is a PNG of its declared size; install button only after `beforeinstallprompt`, prompt only on tap, dismissed and accepted outcomes, `appinstalled`, an event fired before hydration is not lost, Home suggestion dismissal persists, already-installed state, iPhone Safari instructions |

| `mobile` | 360 × 560, 390 × 640, 430 × 700, each with no inset and a 34px bottom safe-area inset (CDP emulation) | `sheets` | Bottom sheets: the scrim ends at the visible bottom; action buttons are fully visible above the inset and inside the 16px gutters; the footer never overlaps the content; long content scrolls inside the sheet. Covers the negative-stock confirmation, review sale, count, adjust, receive, add to list, mark bought, reset and sale reversal sheets |

Short viewport heights stand in for Android Chrome with its browser controls showing; a real phone check is still manual.

The install tests dispatch an event with the same shape as Chromium's `beforeinstallprompt` (`prompt()`, `userChoice`), because an automated browser cannot earn a real one. Real installation on a phone is a manual check.

To run the suite against a deployed site instead of a local build (no local server is started):

```bash
E2E_BASE_URL=https://restockwise.vercel.app pnpm --filter web exec playwright test --project=mobile
```

Every test fails on any browser console error or uncaught page error (`tests/fixtures.ts`). Tests use accessible roles and names, start from an empty browser profile (fresh sample data), and use no fixed sleeps: they wait on visible outcomes.

### Manual

Visual review of screenshots (typography, spacing, colour, hierarchy) at phone and desktop widths is done by hand at each review round and is not automated.
