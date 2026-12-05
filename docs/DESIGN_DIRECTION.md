# RestockWise — Design Direction

> Status: **v0.3: principles document** · Last updated: 2026-12-05
>
> **v0.3 change:** the design system has been defined. This document now holds the design **principles, anti-patterns, voice and accessibility checklist**. Tokens and interface specifications live in the design-definition documents listed in §3.
>
> **v0.2 change:** the platform is now a web-first PWA (Next.js, Tailwind CSS, selective shadcn/ui, Lucide React). The principles are unchanged. Units are now CSS pixels and rem, and §1.1 sets out the platform emphasis. 
>
> Companion documents: [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md) · [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) · [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) · [MVP_ROADMAP.md](./MVP_ROADMAP.md) · Design: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) · [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) · [UX_FLOWS.md](./UX_FLOWS.md) · [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md)
>
> No brand assets (logo) have been supplied (Q-17). The colours and typeface in DESIGN_SYSTEM.md are proposed for approval and become the brand basis once approved.

---

## 1. Design intent

RestockWise should feel like **a serious financial-grade tool that a busy shop owner can use with one hand, standing at the counter, in bright light, on a cheap phone.**

The design combines:
- the **clarity** of a good banking app: confident numbers, calm surfaces, obvious status;
- the **practicality** of professional inventory software: dense where it helps, precise units;
- the **simplicity** informal retail needs: one primary action per screen, plain words;
- the **finish** of a well-funded product: consistent spacing, careful type, real states for every situation.

### Design principles
1. **Answer the shop owner's question first.** Every screen leads with the one thing that matters: what to restock, what sold, what to do next.
2. **Numbers are the interface.** Quantities, Naira amounts and days left are the most important content. Give them typographic weight and tabular alignment.
3. **One obvious action.** Each screen has a single primary action. Secondary actions are visually quieter.
4. **Speak shop, not software.** "Cartons" and "packs", not "SKU units". "You may run out in about 2 days", not "Stockout ETA: 1.8d".
5. **Honest states.** Show the difference between *saved on this device*, *waiting to sync* and *synced* (server-acknowledged), between *estimated* and *recorded*, and between *no data yet* and *zero*.
6. **Calm by default, loud when it matters.** Neutral surfaces. Colour is reserved for status and the primary action.
7. **Nothing decorative that does nothing.** No fake metrics, no dead buttons, no ornamental charts.

### 1.1 Platform emphasis
- **Retailer PWA: designed primarily for Android phone screens.** The reference viewport is about **360–412 CSS px wide** (common Android widths), portrait, one-handed, often on entry-level hardware in bright light. Phones remain the primary target. Owners who keep a laptop in the shop get a **deliberate desktop layout** from 1024px (sidebar navigation, list-plus-detail, a persistent basket panel), defined in SCREEN_INVENTORY §1.5. It is a rearrangement of the same screens, not a separate product.
- **Supplier portal: desktop-capable, mobile-usable.** It works well on large screens (tables, bulk editing) and stays responsive, because suppliers may handle orders from a phone.
- **Admin dashboard: desktop-first**, responsive enough for checks from a phone, and optimised for data density on 1280 px+ screens.
- None of the three should look like a generic admin dashboard template.

## 2. Anti-patterns to avoid

From the brief, and enforced in design review:
- Generic AI-looking SaaS templates and stock dashboard layouts.
- Heavy gradients, glassmorphism, neon accents, drop-shadow stacks.
- A card around everything. Prefer lists, dividers and whitespace, and use a container only when it groups something meaningful.
- Arbitrary corner radii. Use only the radius scale ([DESIGN_SYSTEM §7.1](./DESIGN_SYSTEM.md#71-radius-only-these-values)).
- Unmodified shadcn/ui defaults. shadcn/ui is a source of accessible component primitives to adapt to RestockWise tokens, not a visual identity.
- Emoji or keyboard symbols as icons (e.g. "⚠", "→", "✓" typed as text).
- Mixed type families or ad hoc font sizes.
- Placeholder or fabricated numbers in any screen shown externally. Demo data must be labelled as demo.
- Charts for their own sake, 3D charts, pie charts with many slices.

## 3. Design system and interface specifications (moved)

Sections 3–10 of earlier drafts (provisional colour, typography, spacing, iconography, data visualisation, states, information architecture and desktop layout) have been **superseded** by the design-definition documents:

| Topic | Now defined in |
|---|---|
| Research, visual direction ("Ledger & Market"), colour, typography, icons, spacing, radius, elevation, motion, data visualisation, accessibility tokens | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) |
| Component specifications, variants and states | [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) |
| Navigation, flows, interaction patterns, offline experience | [UX_FLOWS.md](./UX_FLOWS.md) |
| Screens per area, content priority, wireframes, responsive behaviour | [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md) |

Summary of what changed from the provisional direction:
- **Brand colour:** deep green → **petrol** `#0F5E63`, with **ink** `#14212A` as secondary and a sparing **saffron** `#F2B13C` accent, on a warm paper canvas `#F6F5F1`. Green is now reserved for *success* only.
- **Typeface:** Inter → **IBM Plex Sans** (₦ coverage and tabular figures verified; clearer I/l/1; less generic).
- **Retailer navigation:** Home · **Stock** · **Sell** · Restock · More (the Sell tab emphasised; sales history inside Sell).
- **Recommendations:** a dedicated recommendation panel with a petrol leading rule, a suggested quantity, a reason and a confidence line.
- **Sync language:** pending is neutral (not a warning); warning and critical are reserved for real problems.

## 4. Voice and copy

- Plain, warm, direct and respectful. Use short sentences and the second person ("you").
- Use the words retailers use: "carton", "pack", "piece", "sachet", "transfer", "restock", "market".
- No jargon (SKU, inventory velocity, ADS) in the retailer app. Technical terms are allowed only in "How was this calculated?", and are explained there.
- Hedge predictions in proportion to confidence. Never overpromise.
- All strings are externalised. Write copy so it can be translated (no concatenated sentence fragments).
- No unverified statistics or claims in product copy or marketing (NFR-CON-01/02).

## 5. Accessibility checklist (applies to every screen)

- [ ] Text contrast ≥ 4.5:1 (≥ 3:1 for large text and control boundaries)
- [ ] Touch targets ≥ 48 CSS px. Primary actions 56 px.
- [ ] Status shown with icon and text, never colour alone
- [ ] Screen-reader labels on all interactive elements and icons
- [ ] Works at 130% text scaling (browser and Android font-size settings)
- [ ] Readable in bright outdoor light (checked on a real device outdoors)
- [ ] No time-limited interactions except an optional undo

## 6. Design-stage deliverables

| Deliverable | Status |
|---|---|
| Design tokens (colour, type, spacing, radius, elevation, motion) | Defined in DESIGN_SYSTEM.md. Implemented as CSS variables plus a Tailwind theme in M1. |
| Core component specifications | Defined in COMPONENT_GUIDELINES.md. Built in M1–M2. |
| Flows and screen structure | Defined in UX_FLOWS.md and SCREEN_INVENTORY.md |
| High-fidelity visual mockups and a clickable prototype of the four key flows | **Not yet produced.** Recommended next design step (M0 validation track). |
| Logo and wordmark | **Open** (Q-17) |
