# RestockWise — MVP Roadmap

> Status: **Draft v0.2** · Last updated: 2026-12-05
>
> **v0.2 change:** re-planned for the web-first PWA (Next.js) + Express API pnpm monorepo. Flutter, SQLite and Supabase-RLS-first tasks are removed. A PWA/offline feasibility spike is added at the start of M1.
>
> Companion documents: [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md) · [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) · [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) · [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md) · Design: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md)

---

## 1. Sequencing logic

The roadmap follows the brief's priorities (P1 Inventory and Sales → P2 Intelligence → P3 Commerce → P4 Management), shaped by four rules:

1. **Retailer value before marketplace.** The inventory tool and restock engine must be useful with no suppliers on the platform. They are also what generates the data the engine needs.
2. **Prove the risky platform pieces first.** Next.js offline navigation, IndexedDB durability and the sync queue are the biggest technical unknowns of the PWA approach ([TECHNICAL_ARCHITECTURE §15](./TECHNICAL_ARCHITECTURE.md#15-technical-risks-and-limitations)). They are proven in a spike before feature work.
3. **Offline foundations before features.** Every retailer write goes through the Dexie transaction plus outbox path from the first feature. Sync is never retrofitted.
4. **Supply before demand in commerce.** Retailers cannot browse listings until suppliers exist and are verified. A minimal supplier and admin slice therefore comes *before* retailer commerce.

**No calendar durations are given** because team size and composition are unknown (Q-1). Relative size is shown as **S / M / L / XL**.

## 2. Development modules

| Module | Description | Requirements | Location in monorepo |
|---|---|---|---|
| **MOD-FND** Foundations | pnpm workspace, shared TS/ESLint/Prettier configs, CI, environments, Supabase projects (Data API lock-down), Prisma setup | NFR-OPS-* | root, `packages/typescript-config`, `packages/eslint-config`, `packages/db`, `.github/` |
| **MOD-PWA** PWA platform | Manifest, icons, service worker (Serwist), offline shell, update flow, install UX, storage persistence, browser detection | FR-PWA-*, NFR-COMPAT-*, NFR-OFF-05 | `apps/web` |
| **MOD-AUTH** Identity, sessions and RBAC | Phone OTP, server-side cookie sessions, CSRF protection, shops and members, role and tenant middleware, cross-tenant tests | FR-AUTH-*, FR-SHOP-*, NFR-SEC-01/02/07 | `apps/api`, `apps/web`, `packages/validation` |
| **MOD-DS** Design system (foundation) | Tokens as CSS variables + Tailwind theme, shadcn/ui mapping, base components, states, internal token reference page | DESIGN_SYSTEM, COMPONENT_GUIDELINES, NFR-UX-* | `apps/web/src/components` |
| **MOD-LOCAL** Local data layer | Dexie schema and versioning, repositories, cached identity, outbox | FR-SYNC-01, NFR-OFF-* | `apps/web/src/offline` |
| **MOD-CAT** Products and units | Shop products, pack units, catalogue search, quick-start list | FR-PRD-* | web + api + validation |
| **MOD-LEDGER** Inventory ledger | Movements, shared projection function, adjustments, counts, reversals | FR-INV-* | `packages/shared` or `restock-engine`, web, api |
| **MOD-SALES** Sales recording | Quick sell, basket, payment method, count-based inference | FR-SAL-* | web |
| **MOD-SYNC** Synchronisation | Push/pull/bootstrap endpoints, `SyncOperation` idempotency, sync client with Web Locks, retry policy, Needs attention, status UI, Background Sync | FR-SYNC-*, NFR-OFF-* | api + web + validation |
| **MOD-RPT** Reports and home | Sales summaries, top/slow movers, home dashboard | FR-RPT-*, FR-HOME-* | web |
| **MOD-ENG** Restock engine | Shared engine, confidence, explanations, recommendations UI, in-app digest | FR-ENG-*, FR-NOT-01–03 | `packages/restock-engine`, web |
| **MOD-SUP** Supplier onboarding and listings | Registration, verification status, listings, bulk prices | FR-SUP-01–04 | api + `apps/web/src/app/supplier` |
| **MOD-ADM-CORE** Admin core | Admin auth with second factor, supplier verification, catalogue moderation, audit log | FR-ADM-03/04/08/09 | api + `apps/web/src/app/admin` |
| **MOD-COM** Retailer commerce | Listing browse and cache, compare, cart draft, quote, place order | FR-COM-* | web + api |
| **MOD-ORD** Orders and fulfilment | Order state machine, supplier order handling, tracking, receipt → stock, notifications (Web Push + SMS fallback) | FR-ORD-*, FR-SUP-05/06, FR-NOT-04 | web + api |
| **MOD-PAY** Payments | Gateway checkout, webhook verification (only if prepaid is chosen) | FR-PAY-* | api + web |
| **MOD-ADM-FULL** Management dashboards | Platform overview, retailer management, order and delivery monitoring, configuration, supplier performance | FR-ADM-01/02/05/06/07, FR-SUP-07 | web + api |
| **MOD-OPS** Pilot readiness | Monitoring, backups, analytics events, device and browser matrix testing, legal, release process | NFR-OPS-*, success measures | all |

## 3. Module dependencies

```mermaid
graph LR
  FND[MOD-FND] --> PWA[MOD-PWA]
  FND --> AUTH[MOD-AUTH]
  FND --> DS[MOD-DS]
  PWA --> LOCAL[MOD-LOCAL]
  AUTH --> LOCAL
  LOCAL --> CAT[MOD-CAT]
  DS --> CAT
  CAT --> LEDGER[MOD-LEDGER]
  LEDGER --> SALES[MOD-SALES]
  LEDGER --> SYNC[MOD-SYNC]
  SALES --> SYNC
  SALES --> RPT[MOD-RPT]
  LEDGER --> ENG[MOD-ENG]
  SALES --> ENG
  RPT --> ENG
  AUTH --> SUP[MOD-SUP]
  AUTH --> ADMC[MOD-ADM-CORE]
  SUP --> ADMC
  ADMC --> COM[MOD-COM]
  SUP --> COM
  SYNC --> COM
  ENG --> COM
  COM --> ORD[MOD-ORD]
  ORD --> PAY[MOD-PAY]
  ORD --> ADMF[MOD-ADM-FULL]
  ORD --> OPS[MOD-OPS]
  ENG --> OPS
```

Key dependency notes:
- **The M1 spike (MOD-PWA + MOD-LOCAL proof) gates everything offline.** If airplane-mode navigation or durable writes do not work as designed, the retailer route architecture changes before features are built on it.
- **MOD-LEDGER is the keystone.** Its projection function is shared by web and API, so its definition and tests come first.
- **The shared packages (`validation`, `shared`, `restock-engine`) decouple web and API work.** Once a contract (Zod schema) is agreed, frontend and backend can be built in parallel.
- **MOD-ENG needs only local data** (ledger and sales), not sync. It can be built in parallel with MOD-SYNC.
- **MOD-SUP and MOD-ADM-CORE depend only on MOD-AUTH.** They can run in parallel with M2–M4 if capacity exists.
- **MOD-PAY exists only if** Q-2 chooses prepaid payments.

## 4. Milestones

### M0 — Decisions and repository foundations · Size: S
**Goal:** approve the remaining decisions and set up an empty, working monorepo.
- Confirm team composition (Q-1). Approve proposed decisions D-14 to D-30 ([TECHNICAL_ARCHITECTURE §16](./TECHNICAL_ARCHITECTURE.md#16-decision-register)), especially the Prisma location (D-17), session model (D-14), cookie topology (D-15), Serwist (D-16) and the browser baseline (D-29).
- Decide the hosting providers (D-21), the Supabase region (Q-14, D-26), the iOS stance (Q-15) and brand assets (Q-17).
- Scaffold the pnpm workspace: `apps/web`, `apps/api`, `packages/{db,shared,validation,restock-engine,typescript-config,eslint-config}`. Root scripts, pinned Node LTS, `.editorconfig`, Prettier, ESLint import boundaries (web cannot import db).
- Supabase staging project with the Data API locked down (T-13 checklist). Prisma connected with pooled and direct URLs. First empty migration applied in CI.
- CI: install, lint, typecheck, test, migration check, web build. Path-filtered deploy jobs (disabled until hosts are chosen).
- Engine specification and first JSON test vectors in `packages/restock-engine`.
- **Design validation:** high-fidelity mockups and a clickable prototype of the four key flows from [UX_FLOWS.md](./UX_FLOWS.md) (sell, receive stock, count, act on a recommendation) for the retailer validation track.
- **Recommended parallel track: retailer validation.** Test a clickable prototype of "record a sale", "do a stock count" and "read a recommendation" with a small number of Lagos retailers. Include a short **device and browser survey** (Q-16) and a check of whether retailers open links in Chrome or in in-app browsers.

**Exit criteria:** decisions recorded; `pnpm install && pnpm lint && pnpm typecheck && pnpm test` pass on a clean checkout in CI; staging database reachable and locked down.

### M1 — PWA platform spike, identity and app shell · Size: M
**Modules:** MOD-PWA, MOD-AUTH, MOD-DS (foundation), MOD-LOCAL (skeleton)
1. **Spike first (go/no-go):** an installable PWA with two static retailer routes and a Dexie table. Prove that:
   - it installs on Chrome and Samsung Internet (Android);
   - it cold-starts and navigates between routes in airplane mode;
   - a write committed to IndexedDB survives tab close, browser kill and reload;
   - a service worker update does not break the offline shell;
   - Background Sync fires on Chromium, and the foreground fallbacks work on Firefox.
   Automate these as Playwright offline tests.
2. Phone OTP (SMS provider per Q-18), server-side sessions in Postgres, HTTP-only cookies, CSRF checks, rate limits.
3. Shops, members, roles. Tenant-scoping middleware and repository pattern. **Cross-tenant tests in CI.**
4. Retailer app shell: navigation, online/offline indicator, cached identity for offline use, optional app-lock PIN, install invitation, update prompt, unsupported-browser page.
5. Design foundation per [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md): CSS-variable tokens and Tailwind theme, self-hosted IBM Plex Sans (₦ subset verified), shadcn/ui variable mapping, base components from [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) (buttons, inputs, sheets, toasts, banners, sync indicator, bottom navigation), empty/loading/error patterns, i18n string infrastructure.
- **Blocked by / informs:** Q-5 (staff accounts), Q-18 (OTP channel).

**Exit criteria:** spike checks pass in automated tests and on at least one real entry-level Android phone. A user can sign up, create a shop, install the app, close it, reopen it offline and still use the shell. Cross-tenant access is proven impossible by tests.

### M2 — Offline inventory and sales (local) · Size: L
**Modules:** MOD-LOCAL, MOD-CAT, MOD-LEDGER, MOD-SALES
- Dexie schema v1 with versioned migrations. Repositories. **Every write is one transaction: domain records + stock projection + outbox entry.**
- Products, pack units, quick-start list, duplicate warning.
- Append-only ledger with the shared projection function (count snapshot rule): restocks, adjustments with reasons, counts, reversals, negative-stock flagging.
- Fast sale recording (≤3 taps for a common sale), basket, payment method, undo.
- Count-based sales inference (FR-SAL-06), subject to Q-6.
- Zod schemas for every operation type in `packages/validation`.
- Performance profiling on a real entry-level Android phone. JavaScript bundle budget enforced in CI.
- **Blocked by / informs:** Q-6, Q-7, Q-8 (string infrastructure only), Q-12, Q-13.

**Exit criteria:** a shop can run a full day of sales, restocks and counts in airplane mode, including browser restarts, with correct stock levels. Property-based tests show that the projection gives the same result for any ordering or duplication of the same operations.

### M3 — Synchronisation · Size: L
**Module:** MOD-SYNC
- API: `sync/push` (per-operation transactions, `SyncOperation` idempotency, per-operation results), `sync/pull` (`serverSeq` cursor, triggers in raw SQL migrations), `sync/bootstrap` (restore), server `StockLevel` projection, protocol versioning and `upgrade_required`.
- Web: sync runner with a Web Locks guard (lease fallback), all triggers (start, online, visible, timer, Background Sync, manual), backoff with jitter, `inflight` crash recovery, dependency blocking, 401 pause and resume, **Needs attention** list (fix-and-resubmit or explicit discard), sync status indicator and details screen, ageing-data reminders, logout guard, storage persistence status.
- Multi-device and multi-tab scenarios (multi-device scope per Q-5).
- **Chaos tests:** kill the tab mid-push, duplicate and replay batches, reorder batches, simulate server errors, expire the session mid-queue, skew the device clock, open several tabs syncing at once.

**Exit criteria:** zero duplicate movements and zero lost operations across chaos tests; device and server stock converge; restore on a new browser works; every failure mode in [TECHNICAL_ARCHITECTURE §9.7](./TECHNICAL_ARCHITECTURE.md#97-how-failed-operations-are-retried) is visible to the user.

> M3 and M4 can run in parallel once M2's ledger is stable.

### M4 — Reports and restock intelligence · Size: M
**Modules:** MOD-RPT, MOD-ENG
- Sales summaries, top sellers, fast/slow/dead stock, trend chart (lightweight charting, within the bundle budget), profit only with cost data.
- Home dashboard: restock needs, today's performance, next action.
- `packages/restock-engine` v1: ADS with out-of-stock-day exclusion, days of cover, reorder point, target stock, pack-rounded suggestion, velocity class, confidence, structured explanations, and a "How was this calculated?" view.
- Low-stock list and an **in-app digest on open**. Recommendation feedback capture (synced).

**Exit criteria:** all engine vectors pass in CI. Recommendations with too little data show the correct fallback. Every displayed metric is traceable to recorded data.

> **Possible early field test after M4.** M1–M4 make a usable stand-alone retailer PWA. Whether to put it in the hands of a few retailers before commerce exists is a business decision. It would produce real usage data (Q-6, Q-9).

### M5 — Supply side: suppliers, catalogue, admin core · Size: M
**Modules:** MOD-SUP, MOD-ADM-CORE (can start any time after M1 if capacity exists)
- Supplier area (`/supplier`) and admin area (`/admin`) with role-guarded server layouts. **Authorisation enforced by the API.**
- Admin sign-in with email and a second factor. Short admin sessions.
- Supplier registration, verification status, admin verification workflow with reasons.
- Catalogue items and moderation (approve, merge, edit).
- Listings: pack unit, price, minimum order quantity, availability, service areas, bulk update.
- `AuditLog` for all admin actions.
- **Blocked by / informs:** Q-7, Q-10, Q-11, Q-14.

**Exit criteria:** a supplier can register, be verified by an admin and publish listings that a retailer can read. Supplier and admin endpoints pass cross-tenant and role tests.

### M6 — Retailer commerce and order fulfilment · Size: L (XL if prepaid payments are included)
**Modules:** MOD-COM, MOD-ORD, MOD-PAY (conditional)
- Listing browse online with a Dexie snapshot for offline viewing ("prices as of …"). Per-base-unit comparison. Supplier profiles.
- "Restock this" from recommendations with the converted quantity.
- Offline cart draft. Online quote (server re-validation) and place order (idempotency key). Multi-supplier split.
- Order transitions endpoint with the state machine. Supplier order handling (mobile-friendly). Retailer tracking timeline (cached, labelled).
- Receipt confirmation as a queued `order.receive` operation that creates restock movements. Issue reporting. Reorder.
- Notifications: `NotificationOutbox` → Web Push (where permitted) and SMS/WhatsApp fallback.
- Payments per Q-2: pay-on-delivery status recording, or gateway checkout with webhook signature verification and idempotency.
- **Blocked by:** Q-2, Q-3, Q-4, Q-20.

**Exit criteria:** end-to-end flow from recommendation → quote → order → supplier acceptance → dispatch → delivery → receipt, with inventory updated automatically. Order and payment states cannot be forged from the client (tested).

### M7 — Management dashboards · Size: M
**Module:** MOD-ADM-FULL
- Admin overview from real data, retailer management, order management with interventions, delivery monitoring (scope per Q-3), engine-default configuration, supported areas.
- Supplier performance view.
- Admin role separation (Q-19).
- **Blocked by / informs:** Q-14, Q-19.

**Exit criteria:** operations staff can run day-to-day platform operations without direct database access.

### M8 — Pilot readiness · Size: M
**Module:** MOD-OPS
- Sentry on web and API, structured logs, sync-health and SMS-spend monitoring, backups with a restore drill.
- Analytics events for the success measures ([PRODUCT_OVERVIEW §12](./PRODUCT_OVERVIEW.md#12-success-measures-proposed-to-be-confirmed)).
- **Device and browser matrix testing** on real target phones (Chrome, Samsung Internet, Firefox fallback path, in-app browser detection). Accessibility and sunlight readability review.
- Privacy policy and terms (counsel-reviewed), consent, support contact path, help content on installing and on not clearing browser data before syncing.
- Release process: independent web and API deploys, migration runbook, previous-protocol support check, service worker update verification.
- **Blocked by:** Q-9 (pilot definition), Q-14.

**Exit criteria:** pilot readiness checklist signed off; baseline measurement plan in place for the hypotheses in [PRODUCT_OVERVIEW §10](./PRODUCT_OVERVIEW.md#10-unvalidated-hypotheses).

## 5. Summary sequence

```
M0 Decisions & monorepo foundations
 └─ M1 PWA spike (go/no-go) → identity, sessions, app shell
     ├─ M2 Offline inventory & sales ──┬─ M3 Sync ─────────┐
     │                                 └─ M4 Reports+Engine ┤
     └─ M5 Suppliers, catalogue, admin core (parallel if capacity)
                                                           └─ M6 Commerce & orders
                                                               └─ M7 Management dashboards
                                                                   └─ M8 Pilot readiness
```

## 6. Open-question blocking map

| Milestone | Must be answered before starting | Can be answered during |
|---|---|---|
| M0 | Q-1 | Q-14 (hosting region), Q-15, Q-16, Q-17 |
| M1 | — | Q-5, Q-18 |
| M2 | Q-12, Q-13 (scope calls) | Q-6, Q-7, Q-8 |
| M3 | Q-5 (single vs. multi-device test scope) | — |
| M4 | — | Q-6, Q-21 |
| M5 | Q-10 | Q-7, Q-11, Q-14 |
| M6 | Q-2, Q-3, Q-4 | Q-20 |
| M7 | — | Q-14, Q-19 |
| M8 | Q-9 | Q-14 |

## 7. Explicitly deferred (post-MVP candidates)

Barcode scanning (camera via the browser) · customer-credit ledger (unless Q-12 pulls it in) · tested iOS support (unless Q-15 pulls it in) · WebAuthn biometric unlock · local-language UIs · supplier demand insights · multiple supplier users · seasonal/ML forecasting · retailer premium analytics · financing products · multi-branch shops · offline capability for supplier and admin areas.
