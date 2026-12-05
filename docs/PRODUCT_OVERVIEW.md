# RestockWise — Product Overview

> Status: **Draft v0.2** · Owner: RestockWise founding team · Last updated: 2026-12-05
>
> **v0.2 change:** the retailer app is delivered as an installable Progressive Web App, not a native app (see §6).
>
> Companion documents: [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) · [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) · [MVP_ROADMAP.md](./MVP_ROADMAP.md) · [DESIGN_DIRECTION.md](./DESIGN_DIRECTION.md) · Design: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md) · Prototype: [PROTOTYPE.md](./PROTOTYPE.md)

---

## 1. One-line description

RestockWise is a mobile-first, offline-first inventory and restock intelligence platform for informal retailers in Nigeria. It helps a shop owner **know what is selling, know what is running out, and know what to buy next**, and then connects them with verified suppliers to restock.

## 2. Product identity

| Attribute | Value |
|---|---|
| Product | RestockWise |
| Category | B2B retail technology: inventory management and supply-chain intelligence |
| Primary market | Nigeria |
| Initial launch location | Lagos |
| Primary customers | Provisions stores, kiosks, mini-supermarkets, neighbourhood grocery shops, small FMCG retailers |
| Secondary customers | Wholesalers and distributors (suppliers) |
| Internal users | RestockWise operations and administration team |
| Long-term ambition | Become the daily operating system for informal retailers in Nigeria |

## 3. The problem: blind restocking

Many informal retailers manage stock from memory, handwritten notebooks and guesswork. As a result they:

- find a product is out of stock only when a customer asks for it, and lose the sale;
- overstock slow-moving products, which ties up scarce working capital and risks spoilage or expiry;
- have little visibility into which products sell, how fast, and at what margin;
- make frequent, time-consuming trips to wholesale markets;
- find it hard to compare supplier prices;
- have no dependable way to anticipate demand.

Existing B2B commerce platforms mostly solve **sourcing and delivery**. RestockWise addresses the **decision problem that comes before purchasing**: a retailer cannot buy well without knowing what they sell and how fast it moves.

> **Note on market figures.** The original business proposal cites figures such as a ₦340 billion lost-revenue estimate, 1.87 million outlets and a 29% stockout rate. These are **unverified assumptions**. They must not appear in the product, marketing or investor materials until they have been independently verified and their sources documented. See §9.

## 4. What RestockWise does

1. **Records** sales and inventory movements, including offline.
2. **Tracks** stock levels per product.
3. **Identifies** fast-moving and slow-moving products.
4. **Estimates** when products are likely to run out.
5. **Recommends** restock quantities and explains why.
6. **Connects** retailers with verified suppliers.
7. **Enables** ordering and delivery tracking.

Steps 1–5 deliver value **without any supplier on the platform**. This is deliberate. The retailer tool has to be useful on its own before the marketplace exists (see §8, "Retailer value first").

## 5. Users

### 5.1 Retailer (primary)
- Owners or attendants of provisions stores, kiosks and mini-supermarkets.
- Mostly use Android smartphones, often entry-level devices with limited storage and RAM, browsing with Chrome or Samsung Internet (to be confirmed by field research).
- Technical literacy varies and may be limited.
- Transact mainly in cash and bank transfers.
- Connectivity is unreliable or metered, and mobile data has a real cost.
- Need very simple workflows, large controls and clear language.
- Value practical financial benefit (fewer lost sales, less dead stock, fewer market trips) over analytics.

### 5.2 Supplier (secondary)
- Wholesalers and distributors.
- Want to list products, manage prices and availability, receive and fulfil orders, see demand and keep recurring customers.

### 5.3 Administrator (internal)
- The RestockWise team. They verify and manage retailers and suppliers, moderate product listings, monitor orders and deliveries, configure the platform and watch platform health.

## 6. Product surfaces

| Surface | Users | Form factor | MVP priority |
|---|---|---|---|
| Retailer app | Retailers | **Installable Progressive Web App**, designed for Android phone screens, offline-first | P1–P3 |
| Supplier portal | Suppliers | Responsive web area, desktop-friendly, **online-only** | P4 (a minimal slice is needed earlier to supply the catalogue; see roadmap) |
| Admin dashboard | RestockWise team | Desktop-oriented web area, **online-only** | P4 (a minimal verification and moderation slice is needed before commerce) |

All three surfaces are one Next.js web application, with separate role-protected areas, backed by one Node.js (Express) API. Frontend and backend live in one repository. See [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md).

### 6.1 Why a PWA
- **No app store step.** A retailer opens a link and can install the app to the home screen from the browser. This makes onboarding through field agents and shared links easier.
- **Small and updatable.** No large download. Updates arrive automatically the next time the app is opened.
- **One codebase** for the retailer, supplier and admin experiences, so a small team can maintain it.
- **Trade-offs we accept.** Browser capabilities vary. Background sync and push notifications are not available in every browser, scheduled reminders cannot fire while the phone is offline, and browser storage can be cleared by the user. The product is designed around these limits, with fallbacks, instead of pretending they do not exist.

### 6.2 What works without internet
| | What it means for the retailer |
|---|---|
| **The app opens offline** | The installed app launches and moves between screens with no connection. Last-synced information is shown with its date. |
| **Business continues offline** | Recording sales, restocks, adjustments and stock counts, viewing stock, reports and restock advice. All of it is saved on the phone and backed up automatically when the internet returns. |
| **Needs internet** | Signing in, placing and paying for orders, live supplier prices, order status updates, and the whole supplier and admin areas. |

## 7. Differentiator: the Restock Intelligence Engine

The engine turns sales and stock data into **plain-language, explainable** recommendations. For example:

> "Indomie Chicken (70g) is selling quickly: about 18 packs a day over the last 14 days. With 40 packs left, you may run out in about 2 days. Consider buying about 140 packs." (Suggested quantities are in individual units; a pack equivalent is shown only when the retailer has recorded pack sizes.)

Principles:
- **Deterministic and transparent in v1.** It uses average daily sales, days of stock remaining, reorder points and suggested reorder quantities, driven by configurable rules. It makes no AI claims the data cannot support.
- **Every recommendation explains itself**: the inputs used, the time window and the calculation.
- **Honest about data sufficiency.** When there is too little history, the engine says so and falls back to simple low-stock thresholds instead of producing false precision.
- **Built so it can be extended.** The engine can later take seasonality and machine-learning models without changing how recommendations are presented.

## 8. Product principles

1. **Simplicity** over unnecessary complexity.
2. **Reliability** over flashy features.
3. **Useful intelligence** over artificial "AI" branding.
4. **Offline resilience** over assuming constant connectivity.
5. **Transparent recommendations** over unexplained predictions.
6. **Practical business value** over decorative analytics.
7. **Security and data integrity** from the beginning.
8. **Nigerian retail realities** shape product decisions: cash, cartons and pieces, power and data costs, shared phones, market trips.

Working principle drawn from these: **retailer value first.** The inventory and intelligence features must be worth using daily without a marketplace. Commerce builds on top of that habit.

## 9. Business model (hypotheses, not decided)

Potential revenue streams from the proposal:
1. Supplier margins or commissions on fulfilled orders.
2. Supplier subscriptions or premium visibility.
3. Premium retailer analytics (future).
4. Commercial partnerships with distributors.

Decided constraints:
- The MVP prioritises **retailer adoption and successful repeat transactions**.
- **No subscription paywalls in the MVP.**

Not yet decided (see Open Questions in [PRODUCT_REQUIREMENTS.md §10](./PRODUCT_REQUIREMENTS.md#10-open-questions)):
- Whether RestockWise acts as a **marketplace** (suppliers sell directly to retailers, RestockWise takes a commission) or as a **merchant of record** (RestockWise buys and resells). This choice affects payments, tax, liability and regulation.
- How payments are collected in the MVP: pay on delivery, bank transfer, or an online gateway.
- Who carries out deliveries.

## 10. Unvalidated hypotheses

These come from the business proposal. They are **targets to test, not achievements**. They must never be presented as results:

| Hypothesis | How we would learn |
|---|---|
| 10,000-retailer acquisition target | Pilot funnel metrics, then growth experiments |
| 50% reduction in stockouts | Before/after stockout-event measurement in a pilot (needs a defined baseline method) |
| 30% increase in average order value | Order data once commerce is live |
| Same-day delivery across Lagos | Logistics pilot in limited zones |
| Suppliers will provide live inventory | Supplier interviews and pilot behaviour |
| Retailers will record every sale | Pilot usage data; product supports a stock-count alternative (see requirements) |
| Market-size figures (₦340bn, 1.87m outlets, 29% stockout rate) | Independent verification with cited sources |

RestockWise has **no pilot results, customers or testimonials yet**, and nothing in any product or marketing surface may suggest it does.

## 11. What RestockWise is not (for now)

- Not a generic e-commerce storefront.
- Not a full accounting or point-of-sale suite, though it records sales.
- Not a lending or buy-now-pay-later product.
- Not a consumer-facing app.
- Not an "AI" product in its v1 marketing: the intelligence is rules-based and explainable.

## 12. Success measures (proposed, to be confirmed)

Metrics to instrument from the first pilot. Targets are set only after a baseline exists.

- **Activation:** share of onboarded shops that add 20 or more products and record stock within 7 days.
- **Habit:** share of active shops recording sales (or stock counts) on 5 or more days a week.
- **Intelligence usefulness:** share of recommendations viewed, and share acted on (restocked within N days).
- **Data health:** share of shops with enough history for velocity-based recommendations.
- **Commerce:** repeat order rate per retailer, order fulfilment rate, on-time delivery rate.
- **Reliability:** sync success rate, duplicate-operation rate (target: zero), crash-free sessions.
