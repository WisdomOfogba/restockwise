# RestockWise — Technical Architecture

> Status: **Draft v0.2** · Last updated: 2026-12-05
>
> **v0.2 change:** the architecture moves from a native Flutter app with a Supabase-first backend to a **web-first, installable Progressive Web App (Next.js)** with a **separate Node.js/Express REST API**, both in **one pnpm monorepo**. This direction is set by the product owner and is **firm**. All Flutter, SQLite and Drift decisions from v0.1 are withdrawn.
>
> Companion documents: [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md) · [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) · [MVP_ROADMAP.md](./MVP_ROADMAP.md) · [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md) · Design: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md)

---

## 1. Current state of the project

- The repository (`WisdomOfogba/restockwise`) is a **fresh project**: no application code, configuration or dependencies yet. Only `docs/` exists.
- The stack in §3 is **decided** by the product owner. Specific implementation choices within that stack (libraries, deployment hosts, session topology) are marked *Proposed* or *Open* in the decision register (§16) and need approval.

## 2. Architectural drivers

1. **Offline-first retailer PWA.** Sales, adjustments, stock views and recommendations must work with no network and must survive browser closure, reloads and failed syncs.
2. **Inventory integrity.** Stock changes are an append-only ledger. Operations are idempotent. Server balances are never overwritten by client balances.
3. **Multi-tenant isolation.** Shops and suppliers can never access each other's private data. This is enforced server-side on every request and covered by automated tests.
4. **Low-end Android phones and costly data.** Small JavaScript bundles, fast local reads, compact incremental sync.
5. **Small team, small budget.** One repository, one language (TypeScript), two deployable apps, one database. No microservices, no Kubernetes.
6. **Server-authoritative commerce.** Prices, orders and payments are validated by the API. Client claims are never trusted.
7. **Explainable, shareable engine.** One TypeScript restock engine that runs in the browser (offline) and on the server.

## 3. Stack

### 3.1 Decided by the product owner

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui (selectively), Lucide React, Zustand, TanStack Query, React Hook Form, Zod |
| Backend | Node.js, Express.js, TypeScript, REST, Prisma ORM, Zod request validation |
| Database | PostgreSQL hosted on Supabase, Prisma migrations tracked in the repository |
| Offline | IndexedDB via Dexie.js, Service Worker, Background Sync where supported, persistent local sync queue |
| Auth | HTTP-only cookies, server-side authorisation, role-based access control, proper session management |
| Repository | pnpm workspaces monorepo |
| Excluded | Firebase, Flutter, React Native, any separate native mobile app |

### 3.2 How the frontend libraries divide responsibility

Each library has one job. This avoids overlap.

| Concern | Owner | Notes |
|---|---|---|
| **Local business data** (products, movements, sales, stock, outbox) | **Dexie** (IndexedDB) with Dexie's live queries | The source of truth *on the device* for retailer data. Works offline. UI subscribes reactively. |
| **Online server state** (supplier listings, orders, supplier and admin data) | **TanStack Query** | Caching, retries and refetching for REST calls. Not used to persist offline business data. |
| **Ephemeral UI state** (open sheets, selected filters, sync-status snapshot, active basket before confirm) | **Zustand** | Small stores, no persistence of business records. Anything that must survive reload lives in Dexie. |
| **Forms** | React Hook Form + Zod resolvers | The Zod schemas come from `packages/validation`, the same schemas the API uses. |
| **Validation** | Zod | Shared between web and API. |

### 3.3 Supporting libraries (proposed, each justified)

Small additions needed to meet requirements. Each needs approval (D-16 to D-21, §16).

| Need | Proposal | Justification | Alternative |
|---|---|---|---|
| Service worker build integration with Next.js | **Serwist** (`@serwist/next`, Workbox-based) | Next.js does not generate a service worker. Serwist provides precaching of build assets, runtime caching strategies and Background Sync helpers without hand-maintaining Workbox configuration. Successor to the unmaintained `next-pwa`. Maintenance status to be verified at M0. | Hand-written service worker plus Workbox modules (more code, more control) |
| Structured API logging | **pino** (+ `pino-http`) | Fast, low-overhead JSON logs. Supports redaction of phone numbers and tokens. | Console logs (insufficient) |
| HTTP security headers | **helmet** | Standard Express hardening | Manual headers |
| Rate limiting (OTP, sync, auth) | **express-rate-limit** (Postgres-backed store if more than one API instance) | Required by NFR-SEC-07 | Gateway-level limits |
| Web push (optional channel) | **web-push** (VAPID), sent from the API | Standards-based push, **no Firebase** | SMS/WhatsApp only |
| Error tracking | **Sentry** free tier (web and API) | NFR-OPS-01. One vendor for both apps. | Self-hosted logging only |
| Testing | **Vitest**, **Supertest**, **Playwright**, **fake-indexeddb** | Unit tests (shared packages, web, API), API integration, end-to-end and offline browser tests, Dexie in Node tests | Jest (heavier, slower with ESM/TS) |
| Lint and format | ESLint + Prettier with shared configs | NFR consistency across the monorepo | Biome (one tool, less ecosystem coverage) |

**Deliberately not introduced:** Turborepo or Nx (pnpm filters are enough for two apps; revisit if CI time hurts), Redis or job queues (in-process work plus Postgres outbox tables are enough for the MVP), GraphQL, tRPC (the brief specifies REST), Docker in production (PaaS buildpacks suffice), Supabase Auth or Supabase client libraries (see §8.1).

## 4. System overview

```
             Android phone (Chrome / Samsung Internet)                 Desktop / mobile browser
 ┌──────────────────────────────────────────────────────────┐     ┌──────────────────────────┐
 │  apps/web — Retailer PWA (installed)                     │     │  apps/web — /supplier,   │
 │                                                          │     │  /admin (online-only)    │
 │  React UI ──► domain services ──► Dexie (IndexedDB)      │     │  React UI + TanStack     │
 │      ▲            │  • products, units, movements, sales │     │  Query                   │
 │      │            │  • outbox (sync queue), sync state   │     └────────────┬─────────────┘
 │      │            │  • cached listings / orders snapshot │                  │
 │      │            ▼                                      │                  │
 │      │      restock-engine (shared TS, runs offline)     │                  │
 │      │            │                                      │                  │
 │      │      Sync client (Web Locks: one runner)          │                  │
 │      │            │                                      │                  │
 │  Service Worker: app shell precache, static asset cache, │                  │
 │  Background Sync trigger (Chromium only)                 │                  │
 └───────────────────┼──────────────────────────────────────┘                  │
                     │ HTTPS + HTTP-only session cookie (credentials: include) │
                     ▼                                                         ▼
          ┌───────────────────────────────────────────────────────────────────────┐
          │  apps/api — Express (TypeScript, REST, /v1)                            │
          │  middleware: helmet · CORS allowlist · cookie session · CSRF check ·   │
          │  rate limits · Zod validation · RBAC + tenant scoping · pino logs      │
          │  modules: auth · shops · products · sync · reports · catalogue ·       │
          │           suppliers · listings · orders · payments · admin · notify    │
          └───────────────────────────────┬───────────────────────────────────────┘
                                          │ Prisma (pooled connection)
                                          ▼
                      ┌───────────────────────────────────────┐
                      │  PostgreSQL on Supabase               │
                      │  (+ Supabase Storage for images, opt.)│
                      └───────────────────────────────────────┘
       External: SMS/WhatsApp provider (OTP, notifications) · payment gateway (if prepaid) ·
                 browser push services (Web Push, optional)
```

## 5. Monorepo structure

```
restockwise/
├── apps/
│   ├── web/                         # Next.js App Router — retailer PWA + supplier + admin
│   │   ├── public/
│   │   │   ├── icons/               # PWA icons (192, 512, maskable, monochrome)
│   │   │   └── offline.html         # last-resort offline fallback page
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (marketing)/     # public landing, legal pages
│   │   │   │   ├── (auth)/          # sign-in / OTP / onboarding
│   │   │   │   ├── (retailer)/      # offline-capable PWA routes (client-rendered shells)
│   │   │   │   ├── supplier/        # supplier portal (online-only, role-guarded layout)
│   │   │   │   ├── admin/           # admin dashboard (online-only, role-guarded layout)
│   │   │   │   ├── manifest.ts      # web app manifest
│   │   │   │   └── sw.ts            # service worker source (Serwist)
│   │   │   ├── components/          # design-system components (incl. selective shadcn/ui)
│   │   │   ├── features/            # feature modules (sales, inventory, products, restock…)
│   │   │   ├── offline/             # Dexie DB, schema versions, repositories, outbox
│   │   │   ├── sync/                # sync client, scheduler, Web Locks, status store
│   │   │   ├── lib/                 # API client, formatting, i18n
│   │   │   └── stores/              # Zustand stores (UI state only)
│   │   ├── next.config.ts
│   │   └── package.json
│   └── api/                         # Express REST API
│       ├── src/
│       │   ├── modules/             # auth, shops, products, sync, catalogue, suppliers,
│       │   │                        # listings, orders, payments, reports, admin, notify
│       │   │   └── <module>/        # router · controller · service · repository · tests
│       │   ├── middleware/          # session, csrf, rbac, tenant scope, validation, errors
│       │   ├── lib/                 # logger, config (Zod-validated env), sms, push
│       │   ├── jobs/                # in-process scheduled jobs (digests, cleanup)
│       │   ├── app.ts               # Express app factory (testable without listening)
│       │   └── server.ts            # process entry point
│       └── package.json
├── packages/
│   ├── db/                          # Prisma schema, migrations, generated client
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── seed/                    # development-only, clearly-labelled demo data
│   │   └── package.json             # exports the Prisma client — API only
│   ├── shared/                      # domain types, enums, constants, money & unit utils
│   ├── validation/                  # Zod schemas: API contracts, sync ops, forms
│   ├── restock-engine/              # pure TS engine + JSON test vectors
│   ├── typescript-config/           # base / nextjs / node tsconfig presets
│   └── eslint-config/               # shared ESLint (+ Prettier) config
├── docs/
├── .github/workflows/               # CI
├── package.json                     # root scripts (dev, build, lint, test, typecheck)
├── pnpm-workspace.yaml
├── .gitignore
├── .editorconfig
├── .prettierrc
├── .nvmrc                           # pinned Node LTS
└── README.md
```

### 5.1 Deviations from the suggested structure (approval requested)

| Change | Reason |
|---|---|
| **Prisma lives in `packages/db/prisma/`** instead of a root `prisma/` folder | The Prisma client becomes an explicit workspace dependency (`@restockwise/db`). Only `apps/api` declares it, and lint rules forbid `apps/web` from importing it, so database access cannot leak into the frontend. Schema and migrations stay centralised in one place. Prisma's documented monorepo patterns support this. A root `prisma/` folder also works if preferred. (D-17) |
| **Added `packages/restock-engine`** | The engine must run in the browser (offline) and in the API (validation, future server features) from one implementation, tested by one set of vectors. |
| **Added `packages/eslint-config`** | Consistent linting across apps and packages, as the brief requires. |

### 5.2 Package dependency rules

```
apps/web  ──► shared, validation, restock-engine, typescript-config, eslint-config
apps/api  ──► db, shared, validation, restock-engine, typescript-config, eslint-config
validation ──► shared
restock-engine ──► shared
db         ──► (Prisma only)
```
- `apps/web` must never import `packages/db` or anything server-only. This is enforced with ESLint import restrictions.
- Shared packages are framework-free (no React, no Express) so both apps can use them.
- Workspace packages are consumed as TypeScript source (with each app's bundler/`tsx` handling compilation) or built with `tsc`. Decide at M0 based on deployment target.

### 5.3 Independent development and deployment
- `pnpm --filter web dev` and `pnpm --filter api dev` run independently. The web app can point at a staging API.
- Each app has its own build and deploy pipeline. CI uses path filters so web-only changes do not redeploy the API and vice versa (shared-package changes trigger both).
- Database migrations run as an explicit, reviewed deploy step (`prisma migrate deploy`), never automatically from app start-up.

## 6. Offline model: three categories

The product documents use these three categories consistently.

| Category | Meaning | Examples |
|---|---|---|
| **A. Offline application availability** | The app *opens and navigates* without a network: the shell, scripts, styles, icons and fonts come from the service worker cache. | Launching the installed PWA in airplane mode. Navigating between retailer screens. Seeing the last-synced data. |
| **B. Offline business operations** | Business actions that are *completed and durably recorded on the device* without a network, then synced later. | Recording sales, restocks, adjustments and counts. Adding or editing products. Viewing stock, reports and recommendations computed locally. Drafting a cart. Confirming receipt of a delivered order (queued). |
| **C. Online-only operations** | Actions that *require the server at the moment they happen*. The UI disables them offline and explains why. | Sign-in and OTP, account creation, checkout and placing orders, payment, live prices and availability, order status updates from suppliers, staff invitations, image upload, restoring data on a new device, **the entire supplier portal and admin dashboard**. |

Rules:
- Category A without category B would be a misleading website. Every retailer screen that loads offline must say clearly what it can and cannot do offline.
- Cached data shown in category A (e.g. supplier prices, order status) is labelled with its last-updated time and never presented as live.
- Supplier and admin areas are **not offline-capable** in the MVP. The service worker caches only their static assets and never their authenticated API data.

## 7. PWA architecture

### 7.1 Installability
- Web app manifest (`app/manifest.ts`): `name`, `short_name`, `start_url` (retailer home), `scope`, `display: standalone`, `theme_color`, `background_color`, icons (192 px and 512 px, maskable variants, monochrome for Android themed icons), `id`, and optional `shortcuts` (e.g. "Record sale").
- HTTPS everywhere, plus a registered service worker with a fetch handler. These are the installability criteria Chromium browsers require.
- Install prompting: capture `beforeinstallprompt` (Chromium only) and show our own install education at a meaningful moment (after the first successful sale), not on first visit. Browsers without the event (Firefox for Android, Safari) get illustrated "Add to Home screen" instructions instead.
- Display mode detection (`display-mode: standalone`) adjusts the UI, e.g. hiding install prompts.

### 7.2 Service worker responsibilities

| Responsibility | Strategy |
|---|---|
| App shell (retailer routes' HTML and React Server Component payloads, JS, CSS, fonts, icons) | **Precache at install** (versioned build manifest) |
| Other static assets | Cache-first with revisioning |
| Product images | Stale-while-revalidate, size-capped cache with expiry |
| API requests | **Network-only. The service worker never caches business API responses.** Offline business data lives in Dexie, so we never show a stale cached response as if it were real data. |
| Navigation fallback | Retailer routes come from the precache. Any uncached route shows `offline.html` with a link back to the retailer home. |
| Background Sync | When supported, register a `sync` tag after enqueueing operations. The service worker runs the same sync routine as the page (§9.5). |
| Updates | A new service worker installs in the background and waits. The UI shows "Update available — reload". A new version never activates in the middle of a sale. The new version's Dexie schema migrations run on next load (§9.9). |

### 7.3 Next.js App Router constraints for offline routes
App Router navigations fetch React Server Component payloads from the server. Retailer routes are therefore designed to be **static, client-rendered shells**:
- no server-side data fetching, `cookies()` reads or dynamic rendering in `(retailer)` layouts and pages;
- all retailer data is read from Dexie in client components;
- their HTML and RSC payloads are generated at build time and precached.

Route protection for the retailer area is done client-side from the locally cached session identity, and authoritatively by the API on every request. Middleware redirects are used only for online, server-rendered areas (`supplier/`, `admin/`, auth pages).

*This is the main framework risk (§15, T-3) and is proven in an M1 spike before feature work.*

### 7.4 Storage durability
- Dexie stores data in IndexedDB, which persists across browser restarts and reloads.
- **Eviction risk:** without persistent storage, browsers may evict an origin's data under storage pressure. The app calls `navigator.storage.persist()` after install or first use. Chromium grants it based on heuristics (e.g. installed PWA, engagement), so it is not guaranteed. The app checks `navigator.storage.persisted()` and `estimate()`, shows storage status in sync details, and warns when storage is low.
- **User-initiated data clearing** (clearing site data, some uninstall paths) deletes IndexedDB. The browser cannot prevent this. Mitigations: sync as soon as connectivity allows, show the count and age of unsynced records prominently, warn before logout, and explain in help content that clearing browser data before syncing deletes unsynced sales.

### 7.5 Browser compatibility (Android focus)

| Capability | Chrome (Android) | Samsung Internet | Firefox (Android) | In-app browsers (WhatsApp/Facebook/Instagram webviews) | Opera Mini (extreme mode) | Safari iOS (not primary) |
|---|---|---|---|---|---|---|
| Service worker + offline shell | Yes | Yes | Yes | Varies, often limited | **No** | Yes |
| IndexedDB | Yes | Yes | Yes | Varies; storage may be separate from the main browser | **No** | Yes (eviction after periods of non-use for non-installed sites) |
| Install prompt event (`beforeinstallprompt`) | Yes | Yes | No (menu "Add to Home screen"/install) | No | No | No (Share → Add to Home Screen) |
| Background Sync API | Yes | Yes | **No** | No | No | **No** |
| Periodic Background Sync | Limited (installed, engagement-gated; not relied on) | Limited | No | No | No | No |
| Web Push | Yes (permission) | Yes | Yes | No | No | Only for installed web apps on recent iOS |
| Scheduled local notifications while offline | **No standard API** | No | No | No | No | No |
| Web Locks API | Yes | Yes | Yes | Varies | No | Yes |
| `storage.persist()` | Heuristic grant | Heuristic grant | Prompt or heuristic | Varies | No | Limited |

Exact versions are pinned during M0 using current compatibility data and the device survey (Q-16). The table states direction, not version guarantees.

**Supported baseline (proposed):** current and recent versions of Chrome for Android and Samsung Internet (Chromium-based) are **fully supported**. Firefox for Android is **supported with fallbacks** (no Background Sync, manual install). In-app webviews and Opera Mini are **unsupported for retailer use**: the app detects them and shows an "Open in Chrome" prompt. iOS is not an MVP target (Q-15).

### 7.6 Fallbacks for uneven browser support

| Feature | Primary mechanism | Fallback (always present) |
|---|---|---|
| Sync when connectivity returns | Background Sync (Chromium) | Sync on app start, on the `online` event, on `visibilitychange` to visible, a timer every few minutes while the app is open, and a manual **Sync now / Retry** button |
| Low-stock digest | In-app digest on open (works offline). Optional Web Push digest from the server based on synced data (online). | In-app low-stock list and home-screen badge area. **No promise of offline scheduled notifications.** |
| Order status alerts | Web Push (if permitted) | SMS/WhatsApp (Q-18), in-app status on next open |
| Install | `beforeinstallprompt` custom prompt | Illustrated manual instructions |
| Single sync runner across tabs | Web Locks API | IndexedDB-based lease (timestamped lock row in Dexie) |
| Durable storage | `storage.persist()` granted | Visible unsynced-data warnings and aggressive sync |

## 8. Backend architecture (Express)

### 8.1 Role of Supabase
Supabase is used as **managed PostgreSQL** (backups, pooling, dashboard), and optionally **Supabase Storage** for product images through API-issued signed URLs. The Express API is the **only** database client.
- Supabase Auth is **not** used. Authentication and sessions are implemented in the API with HTTP-only cookies, as the brief requires.
- **Lock down Supabase's auto-generated Data API.** Supabase exposes tables in the `public` schema over its REST API by default. Mitigation (choose at M0, D-18): keep application tables in a non-exposed schema and/or enable RLS with *no policies* on every table (deny-all for `anon`/`authenticated` roles), and disable the Data API if it is unused. Prisma connects with a dedicated database role that is unaffected.
- Connection handling: Prisma uses Supabase's **pooled connection string** at runtime and the **direct connection** (`directUrl`) for migrations.

### 8.2 Layering
`router → validation middleware (Zod) → auth/RBAC/tenant middleware → controller → service → repository (Prisma)`
- **Services** hold business rules (ledger, order state machine, sync processing) and are framework-free for testability.
- **Repositories** are the only code that touches Prisma, and **every tenant-scoped repository method requires a tenant context** (`shopId` or `supplierId`) resolved from the authenticated membership, never from the request body alone.
- **Errors** use a consistent JSON shape `{ error: { code, message, details? } }` with stable machine-readable codes used by the web app and sync client.
- **API versioning** with a `/v1` prefix.

### 8.3 REST surface (indicative)

| Area | Endpoints (illustrative) |
|---|---|
| Auth | `POST /v1/auth/otp/request`, `POST /v1/auth/otp/verify`, `POST /v1/auth/logout`, `GET /v1/auth/session` |
| Shops | `POST /v1/shops`, `GET/PATCH /v1/shops/:shopId`, members under `/v1/shops/:shopId/members` |
| Sync | `POST /v1/shops/:shopId/sync/push`, `GET /v1/shops/:shopId/sync/pull?cursor=&limit=`, `GET /v1/shops/:shopId/sync/bootstrap` |
| Catalogue | `GET /v1/catalogue/items?q=` |
| Listings | `GET /v1/listings?area=&catalogueItemId=` |
| Orders | `POST /v1/shops/:shopId/orders/quote`, `POST /v1/shops/:shopId/orders`, `GET /v1/shops/:shopId/orders`, `POST /v1/orders/:orderId/transitions` |
| Payments | `POST /v1/payments/:orderId/initialise`, `POST /v1/webhooks/<provider>` |
| Supplier | `/v1/supplier/...` (profile, listings, bulk update, orders) |
| Admin | `/v1/admin/...` (verification, moderation, orders, config, audit log) |

Retailer business writes (sales, movements, product edits) go **only through sync push**, including when online. One write path means one set of idempotency and validation rules.

## 9. Inventory and synchronisation architecture

### 9.1 Records vs. balances
- **Stock movement records** are the immutable facts: sale, restock or purchase, adjustment (damaged, expired, lost, personal use, correction), return, count snapshot, reversal, order receipt, opening stock. They are append-only and never updated or deleted.
- **Inventory balances** are calculated from movements. The device calculates them in Dexie for offline display. The server maintains a `stock_levels` projection in the same transaction as movement insertion. **Neither side ever accepts a balance from the other as input.** The client never sends "stock is now 14". It sends the movement that caused it.

### 9.2 Projection rule (identical on device and server)
```
stock(product) = latest count snapshot qty (or 0 if none)
              + Σ qty_base of non-count movements with occurred_at > snapshot.occurred_at
```
The function lives in `packages/restock-engine` (or `packages/shared`) and is used by both apps, so the same set of movements always produces the same balance on both sides. Ties in `occurred_at` are broken by operation ID (UUIDv7), so ordering is total and deterministic.

### 9.3 Local data model (Dexie)
| Table | Purpose |
|---|---|
| `products`, `productUnits` | The shop's catalogue (synced) |
| `movements` | Ledger entries (local and synced), each with `syncStatus: pending|synced|rejected` |
| `sales` | Sale headers grouping sale-line movements |
| `stockLevels` | Local projection cache, recomputed transactionally on each movement write |
| `outbox` | **Persistent sync queue** (§9.4) |
| `syncState` | Pull cursor, last successful push and pull times, protocol version |
| `cache_listings`, `cache_orders` | Read-only snapshots of server data with `fetchedAt` |
| `session` | Cached identity for offline use (user ID, shop ID, role, display name). **No tokens. The session cookie is HTTP-only and not readable by JavaScript.** |
| `meta` | Device ID, schema version, app-lock PIN hash (if set) |

### 9.4 How offline operations are queued
1. A user action (e.g. confirm sale) runs **one Dexie read-write transaction** that writes the domain records (sale + movements), updates `stockLevels`, and appends one `outbox` entry per operation.
2. Only after the transaction commits does the UI show success. If the transaction fails, the UI shows an error and nothing is half-written.
3. Outbox entry fields: `opId` (UUIDv7, generated on device), `type` (e.g. `sale.record`, `movement.adjust`, `product.upsert`, `count.record`, `order.receive`), `payload` (validated against the shared Zod schema before enqueueing), `shopId`, `userId`, `deviceId`, `createdAt`, `status` (`pending|inflight|acked|rejected|blocked`), `attempts`, `nextAttemptAt`, `lastError`.
4. Operations are **never removed** from the outbox until acknowledged, and acknowledged entries are kept for a retention window (e.g. 30 days) for diagnostics. Rejected entries are kept until the user resolves them.

Because IndexedDB is durable and the write commits before confirmation, a recorded sale survives **browser closure, reloads, lost connectivity and failed sync attempts**.

### 9.5 How operations are submitted
- One sync routine, shared by the page and the service worker, guarded by a **Web Locks** lock (`restockwise-sync`) so only one runner (tab or service worker) syncs at a time.
- **Triggers:** enqueue, app start, `online` event, page visible, periodic timer while open, Background Sync event (Chromium), manual "Sync now".
- **Push:** take up to N pending operations (e.g. 100) in `createdAt` order, mark them `inflight`, and `POST /v1/shops/:shopId/sync/push` with `{ deviceId, protocolVersion, appVersion, ops[] }` and the session cookie.
- **Server processing:** each operation is validated (Zod, same schema), authorised (membership and role for the shop), and applied **in its own database transaction**. The response lists a result per operation: `accepted | duplicate | rejected{code, message}`.
- **Pull** after push: `GET /sync/pull?cursor=` returns server changes with `server_seq > cursor` (other devices' movements, product edits, server-side receipt movements), applied in a Dexie transaction, then the projection is recomputed for affected products.
- **Crash recovery:** at start-up, any `inflight` entries are reset to `pending`. Re-sending them is safe because of idempotency.

### 9.6 How duplicates are detected
- The `opId` is the idempotency key. The server records every processed operation in a `sync_operations` table (`op_id` primary key, `shop_id`, `type`, `result`, `processed_at`). The movement and sale tables also use client IDs as primary keys.
- Processing an `opId` that already exists returns its **stored result** as `duplicate`, with no side effects. The client treats `duplicate` exactly like `accepted`.
- Insert-or-ignore semantics (`INSERT … ON CONFLICT DO NOTHING`, run through Prisma raw queries inside the transaction where Prisma's API cannot express it) prevent races when two requests carry the same operation.
- Payload mismatch for an existing `opId` (same ID, different content) is rejected with `op_id_conflict` and logged as a client bug. It is never silently merged.

### 9.7 How failed operations are retried

| Failure | Classification | Client behaviour |
|---|---|---|
| Network error, timeout, 5xx, 429 | **Transient** | Back to `pending`. Exponential backoff with jitter (e.g. 2 s → 5 min cap). Retried indefinitely. Status shows "Waiting to sync". |
| 401 session expired | **Auth** | Pause the whole queue, mark it `blocked`, prompt re-login. The queue resumes after the **same user** logs in. |
| 403 no longer a shop member | **Authorisation** | Mark affected operations `rejected`. Surface them to the user. Never delete them silently. |
| 400 validation / 409 business rule | **Permanent** | Mark `rejected` with a reason. Shown under **Sync → Needs attention**. |
| `upgrade_required` | **Protocol** | Pause the queue and prompt an app update. Operations are kept and resubmitted after the update. |

Rejected operations offer explicit choices: **fix and resubmit** (a new operation that references the original) or **discard** (an explicit user action that is recorded locally and on the server in the audit trail). Nothing is ever dropped automatically.

**Dependency ordering:** operations referencing a product created offline are sent after the product's `product.upsert` in the same queue. If a parent operation is rejected, its dependants are marked `blocked` (reason `dependency_rejected`) instead of failing obscurely.

### 9.8 How concurrent updates are resolved

| Data | Rule |
|---|---|
| Movements, sales | No conflict: append-only, deduplicated by ID. Concurrent sales from two devices both apply. |
| Corrections | Reversal movements referencing the original. Never update or delete. |
| Product fields (name, price, threshold, units) | Field-level **last-writer-wins by server processing order**, with a per-product `version`. The previous value is kept in `product_revisions`. When a device's edit overwrote a different value written since that device's last pull, the owner sees "Product changed on another device" with both values and can keep either. |
| Archive vs. edit | Archive wins. Edits still apply to the archived record. |
| Sale referencing an archived product | **Accepted.** The sale happened. The product stays archived and is flagged for review. |
| Pack unit factor changed while offline sales exist | Movements store `qty_base` at entry time, so historical stock is unaffected. |
| Server-owned data (catalogue, listings, orders, payments) | Server wins. The device holds read-only caches. Retailer actions on orders go through online endpoints, except receipt confirmation, which is a queued operation validated server-side. |

### 9.9 How stock discrepancies are handled
- **Device vs. server balance:** both derive from the same movements with the same function, so after a full push and pull they must match. The pull response includes per-product server balances **for verification only**. If a mismatch persists after sync, the device recomputes from its movements, requests a targeted resync of that product's movements, and reports telemetry. It never overwrites its ledger with the server's number.
- **System vs. physical stock:** resolved by **stock counts** (absolute snapshots). The variance is recorded as data for shrinkage reporting and inferred sales, not hidden.
- **Negative stock:** allowed (the sale happened) after explicit user confirmation in the UI. The movement is stored exactly as recorded (never clamped to zero, never dropped), and a reconciliation flag is kept until a count movement resolves it (FR-INV-07).
- **Clock problems:** both `occurred_at` (device) and `received_at` (server) are stored. Operations with `occurred_at` in the future relative to `received_at`, or implausibly old, are flagged. The app warns when the device clock looks wrong.
- **IndexedDB schema migrations:** Dexie version upgrades are additive and tested with populated outboxes. A migration must never drop or rewrite pending operations.

### 9.10 How the user is informed
- A **persistent sync indicator** in the retailer app header: `Synced` (only after server acknowledgement) · `12 waiting to sync` · `Syncing…` · `Offline` · `Sync problem`. "Saved on this device" describes a committed local write; it never implies the server has the data. It always uses an icon and a label.
- A **Sync details** screen showing: last successful sync time; pending count and age of the oldest pending item; a **Retry now** button; the **Needs attention** list with rejected operations, reasons and resolve actions; storage persistence status; and the app version.
- Escalating nudges when unsynced data gets old (e.g. more than 24 hours): "12 sales from yesterday are saved only on this device. Connect to the internet so they can sync."
- Pending items show a small "not yet synced" marker where it matters (sales list, multi-device reports).
- Logout with pending operations is blocked by default. Explicit confirmation with consequences is required to proceed.

### 9.11 Multiple users on one device
The outbox is tagged with `userId` and `shopId`. If a different user signs in on the same browser while operations are pending, those operations are **not** sent under the new user's session. The app explains that the previous user must sign in to sync, and keeps the data. *Whether shared devices are supported is part of Q-5.*

## 10. Restock engine
- `packages/restock-engine` is a pure TypeScript library with no I/O: `recommend(history, stockState, params, engineVersion) → { status, adsPerDay, daysOfCover, reorderPoint, targetStock, suggestedQty{packs, base}, velocityClass, confidence, explanationData }`.
- Runs **in the browser** from Dexie data (offline, category B) and **in the API** when needed. One implementation means device and server agree (FR-ENG-33).
- Returns structured explanation data. The web app renders localised copy from templates.
- JSON test vectors live with the package and run in CI.
- Parameters cascade: platform → shop → product. They are delivered by sync pull.
- Later ML or seasonal models plug in behind the same interface, selected by `engineVersion`, and are evaluated against stored recommendation feedback before rollout.

## 11. Authentication, sessions and authorisation

### 11.1 Sign-in
- **Retailers and suppliers:** phone number with a one-time code sent by SMS (WhatsApp to be evaluated, Q-18). The API generates codes, stores only a **hash** with expiry (e.g. 5–10 minutes) and an attempt counter, and rate-limits per phone number and IP.
- **Admins:** email plus a mandatory second factor (TOTP proposed). No phone-OTP-only admin access.

### 11.2 Sessions (proposed: server-side opaque sessions, D-14)
- On successful verification, the API creates a session row (`sessions`: hashed random token, user ID, created/last-seen/expiry timestamps, user agent, device ID) and sets a cookie: **`HttpOnly; Secure; SameSite=Lax; Path=/`**.
- Opaque, revocable sessions are preferred over JWTs. Logout, "sign out other devices" and admin suspension take effect immediately. Session lookup is one indexed query.
- **Retailer sessions are long-lived with rolling expiry** (e.g. 30 days of inactivity, absolute maximum e.g. 90 days, to be confirmed), because shop owners may be offline for days and must not lose access to sync. Supplier and admin sessions are shorter (admin e.g. 8–12 hours).
- The token is rotated on privilege change and periodically.
- **Offline:** the retailer app runs from Dexie and the cached identity without contacting the server. If the session expired while offline, the queue pauses at the next sync (401) and resumes after the same user signs in again. No data is lost.

### 11.3 Cookie topology (proposed, D-15)
- Production: `app.<domain>` (web) and `api.<domain>` (API) on the **same registrable domain**, so requests are same-site and `SameSite=Lax` cookies are sent with `credentials: 'include'`. The cookie is host-only on the API host.
- CORS: explicit origin allowlist with `credentials: true`. No wildcards.
- Development: `localhost` on different ports counts as same-site for cookies.
- *Alternative:* proxy `/api/*` through Next.js rewrites to make requests same-origin. This is simpler for cookies but sends every API call through the web host. It is not preferred because it couples deployments.

### 11.4 CSRF
`SameSite=Lax` blocks most cross-site writes. In addition, state-changing requests must carry a custom header (e.g. `X-Requested-With`) and pass a strict `Origin` check against the allowlist. A double-submit CSRF token can be added if any form-encoded endpoints appear. Payment webhooks are exempt and are authenticated by signature instead.

### 11.5 Authorisation (RBAC + tenant scoping)
- **Roles:** `retailer:owner`, `retailer:staff` (if Q-5), `supplier:owner`, `supplier:staff` (Later), `admin:support`, `admin:operations`, `admin:superadmin` (Q-19).
- Middleware resolves the user from the session, then resolves **membership** for the addressed `shopId`/`supplierId`. It rejects with 403 if there is no membership, then checks the role against a permission map.
- Repositories require the resolved tenant context (§8.2).
- **Automated cross-tenant tests** for every endpoint: user A attempting to read or write shop B's resources must get 403/404 (NFR-SEC-01).
- **Defence in depth (Open, D-18):** Postgres RLS keyed on a per-transaction setting (`set_config('app.shop_id', …)`) could add a second barrier. It complicates Prisma usage (interactive transactions per request), so it is deferred unless required. Application-level enforcement plus tests is the MVP baseline.
- The Next.js `supplier/` and `admin/` layouts check the session server-side for UX redirects. **The API remains the authority.** Hiding a page is not authorisation.

## 12. Data model (Prisma, initial sketch)

All IDs are UUIDv7 (client-generatable for offline-created records). Money is **integer kobo**. Quantities are **integer base units**.

- **Identity and access:** `User` (phone, name, status), `Session`, `OtpChallenge`, `AdminUser` (email, TOTP secret encrypted, role), `Device`.
- **Tenancy:** `Shop` (name, type, area/LGA, location, settings JSON), `ShopMember` (shopId, userId, role, status), `Supplier` (business details, verificationStatus, serviceAreas), `SupplierMember`.
- **Catalogue and products:** `CatalogueItem` (brand, name, variant, category, barcode?, status), `Product` (shopId, catalogueItemId?, name, baseUnit, sellingPriceKobo, costPriceKobo?, lowStockThreshold?, archivedAt, version, serverSeq), `ProductUnit` (productId, name, factorToBase), `ProductRevision`.
- **Ledger:** `StockMovement` (id = client opId, shopId, productId, type, qtyBase signed or count absolute, unit entry fields, unitPriceKobo?, reason?, saleId?, reversesId?, orderId?, source `recorded|inferred`, occurredAt, receivedAt, deviceId, createdBy, serverSeq), `Sale` (id, shopId, totalKobo, paymentMethod, occurredAt, …), `StockLevel` (shopId, productId, qtyBase, lastCountAt), `SyncOperation` (opId PK, shopId, type, payloadHash, result, processedAt).
- **Commerce:** `SupplierListing`, `Order`, `OrderItem` (price snapshot), `OrderEvent` (append-only), `Payment` (providerReference unique, rawEvent JSON).
- **Intelligence and operations:** `EngineParameters`, `RecommendationFeedback`, `AuditLog` (append-only), `NotificationOutbox`, `PushSubscription`.
- `serverSeq` is populated from a Postgres sequence via triggers defined in **raw SQL inside Prisma migrations**, because Prisma's schema language does not express triggers.

## 13. Commerce flow (server-authoritative)
1. The retailer browses listings online. A snapshot is cached in Dexie for offline viewing, labelled "prices as of …". The cart draft lives in Dexie.
2. **Quote** (`POST /orders/quote`): the API reloads current prices, availability, minimum order quantity and service area, computes totals server-side, and returns any differences for the retailer to accept.
3. **Place order** (`POST /orders`, idempotency key from the client): creates one order per supplier with price snapshots and an initial `OrderEvent`.
4. **Payment, if prepaid (Q-2):** the API initialises a gateway transaction and returns the hosted checkout URL. The webhook handler verifies the signature, calls the gateway's verify endpoint, checks amount and currency, and records the payment idempotently. Only then is the order `paid`.
5. **Transitions** go only through `POST /orders/:id/transitions`, which enforces the state machine and actor permissions ([PRD §7.2](./PRODUCT_REQUIREMENTS.md#72-order-state-rules-proposed)).
6. **Receipt:** the retailer's confirmation (queued offline if needed) is an `order.receive` sync operation. The server validates it against the order and creates `order_receipt` movements.
7. Notifications come from a Postgres `NotificationOutbox` processed in-process by the API (Web Push and/or SMS), with retries.

## 14. Deployment and environments
- **Web (`apps/web`)**: a Next.js-native host such as Vercel (free/hobby for development; a commercial plan is required for commercial production use — verify terms), or Netlify/Cloudflare equivalents. (D-21, Open)
- **API (`apps/api`)**: a single Node.js service on an affordable PaaS such as Render, Railway or Fly.io, in a region close to the Supabase database. Start with one instance and scale vertically first. (D-21, Open)
- **Database**: Supabase Postgres. Separate projects for staging and production. A production tier with backups. Region chosen with the data-residency review (Q-14, D-26).
- **Images**: Supabase Storage via API-issued signed URLs (avoids a new vendor). Optional.
- **Environments**: local (Postgres via Supabase CLI or plain Docker Postgres), staging and production. Configuration is validated at start-up with Zod. Secrets are kept in the host's secret store and GitHub Actions secrets, never in the repository.
- **CI (GitHub Actions)**: install (pnpm, frozen lockfile), lint, typecheck, unit tests, API integration tests against an ephemeral Postgres, migration check (`prisma migrate diff`/apply on a fresh database), web build, and Playwright tests including offline scenarios.
- **Releases**: web and API deploy independently. The API supports the previous sync protocol version (NFR-OPS-04) because installed PWAs may run an older cached build until they update.
- **Cost posture**: free or low tiers until usage justifies upgrades. No Kubernetes, no self-managed servers, no paid sync service. **Verify current pricing at decision time.**

## 15. Technical risks and limitations

| # | Risk / limitation | Impact | Mitigation |
|---|---|---|---|
| T-1 | **Browser storage eviction or user clearing site data** | Unsynced sales could be lost outside our control | `storage.persist()`, aggressive sync, prominent unsynced counts and age, pre-logout guard, help content, storage telemetry |
| T-2 | **Uneven Background Sync support** (no Firefox, no Safari) | Sync waits until the app is opened | Foreground triggers plus timer plus manual retry (§7.6). Background Sync is an optimisation, never a dependency. |
| T-3 | **Next.js App Router offline navigation** (RSC payload fetches, dynamic rendering) | Retailer routes might fail to load offline | Static client-rendered retailer shells, precached HTML and RSC payloads, an M1 spike proving airplane-mode navigation before feature work, and Playwright offline tests in CI |
| T-4 | **No offline scheduled notifications on the web** | Low-stock reminders cannot fire while offline and closed | In-app digest on open. Optional server Web Push after sync. Clear expectations in copy. |
| T-5 | **In-app browsers and data-saver browsers** (WhatsApp/Facebook webviews, Opera Mini) | No install, separate or missing storage | Detection with an "Open in Chrome" prompt. Unsupported for retailer use. |
| T-6 | **Duplicate or lost operations** | Inventory corruption | Client UUIDs, server `SyncOperation` idempotency, per-op transactions, never deleting unacked operations, chaos tests (kill tab mid-sync, replay, reorder, duplicate batches) |
| T-7 | **Device/server divergence** | Wrong stock shown | Shared projection function, verification balances on pull, targeted resync, telemetry |
| T-8 | **Device clock errors** | Wrong ordering around counts and in analytics | Dual timestamps, plausibility flags, wrong-clock warning |
| T-9 | **Old cached PWA builds talking to a newer API** | Sync failures after deploys | Protocol versioning, previous-version support, `upgrade_required`, service worker update prompt |
| T-10 | **IndexedDB schema upgrades with pending operations** | Queue loss | Additive Dexie migrations, upgrade tests with populated outboxes |
| T-11 | **Multi-tab concurrency** | Double submission, racing writes | Web Locks single runner (lease fallback). Dexie transactions are atomic across tabs. Server idempotency as the final guard. |
| T-12 | **JavaScript weight on low-end phones** | Slow start, battery and data cost | Bundle budgets in CI (e.g. retailer initial JS ≲ 200 KB gzipped, to be confirmed), route-level code splitting, selective shadcn/ui, no heavy chart library in the critical path |
| T-13 | **Supabase Data API exposure** | Unauthorised table access if left open | Non-exposed schema and/or deny-all RLS, Data API disabled if unused, verified in an M0 checklist |
| T-14 | **Prisma with Supabase pooling** | Connection exhaustion or prepared-statement issues | Pooled URL with the settings Prisma documents for transaction-mode pooling, direct URL for migrations |
| T-15 | **Cookie and CORS misconfiguration across subdomains** | Auth failures or CSRF exposure | Same-site topology, an Origin allowlist, automated tests for cookie flags and CSRF rejection |
| T-16 | **Shared or lost phones** | Shop data exposed. Browser storage is not encrypted per app. | Optional app-lock PIN (hashed locally), short admin sessions, remote "sign out all devices" (revokes server sessions; cannot wipe local IndexedDB) |
| T-17 | **OTP delivery and cost in Nigeria** | Sign-in friction, SMS spend | Provider evaluation, WhatsApp option, rate limits, spend alerts |
| T-18 | **Payment spoofing** | Fraudulent "paid" orders | Server-only verification, webhook signatures, idempotent handling |

## 16. Decision register

| ID | Decision | Status |
|---|---|---|
| D-01 | Nigeria-first, Lagos launch | **Decided** (brief) |
| D-02 | Mobile-first, offline-first retailer experience | **Decided** (brief) |
| D-03 | Deterministic, explainable engine in v1; no ML claims | **Decided** (brief) |
| D-04 | No subscription paywalls in the MVP | **Decided** (brief) |
| D-05 | Lucide icons (Lucide React) | **Decided** (brief) |
| D-06 | Installable PWA as the primary retailer app; no Flutter, React Native or native app | **Decided** (v0.2 direction) |
| D-07 | Next.js App Router, React, TypeScript, Tailwind, selective shadcn/ui, Zustand, TanStack Query, React Hook Form, Zod | **Decided** (v0.2 direction) |
| D-08 | Express + TypeScript REST API, Prisma, PostgreSQL on Supabase, Zod validation | **Decided** (v0.2 direction) |
| D-09 | pnpm workspaces monorepo, web and API logically separated and independently deployable | **Decided** (v0.2 direction) |
| D-10 | Dexie/IndexedDB, service worker, Background Sync where supported, persistent sync queue | **Decided** (v0.2 direction) |
| D-11 | HTTP-only cookie sessions, server-side authorisation, RBAC | **Decided** (v0.2 direction) |
| D-12 | No Firebase | **Decided** (v0.2 direction) |
| D-13 | Append-only movement ledger; balances derived, never accepted from clients | **Decided** in principle (v0.2 direction); details in §9 proposed |
| D-14 | Server-side opaque sessions in Postgres (not JWT); long rolling retailer sessions | Proposed |
| D-15 | Same-site subdomain cookie topology (`app.` / `api.`) | Proposed |
| D-16 | Serwist for service worker integration | Proposed |
| D-17 | Prisma schema and migrations in `packages/db/prisma/` (instead of root `prisma/`) | Proposed |
| D-18 | Tenant isolation in the API layer; Supabase Data API locked down; Postgres RLS as optional defence-in-depth | Proposed (RLS part **Open**) |
| D-19 | Supabase used as managed Postgres (+ optional Storage) only; no Supabase Auth or client SDK | Proposed |
| D-20 | Optional Web Push via VAPID from the API | Proposed |
| D-21 | Hosting: Next.js host (e.g. Vercel) + Node PaaS (e.g. Render/Railway/Fly.io) | **Open** |
| D-22 | Integer kobo for money; integer base units for stock | Proposed (strongly recommended) |
| D-23 | Negative stock allowed and flagged | Proposed |
| D-24 | Supporting libraries: pino, helmet, express-rate-limit, Sentry, Vitest, Supertest, Playwright, fake-indexeddb, ESLint + Prettier | Proposed |
| D-25 | No Turborepo/Nx initially; pnpm filters only | Proposed |
| D-26 | Hosting region and data residency | **Open** (Q-14) |
| D-27 | Payment gateway and payment model | **Open** (Q-2, Q-4) |
| D-28 | SMS/WhatsApp provider | **Open** (Q-18) |
| D-29 | Supported-browser baseline (Chrome + Samsung Internet full; Firefox with fallbacks; webviews and Opera Mini unsupported; iOS not targeted) | Proposed (Q-15, Q-16) |
| D-30 | Retailer business writes go only through sync push (even when online) | Proposed |
