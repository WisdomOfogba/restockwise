# RestockWise

Inventory and restock intelligence for neighbourhood retailers. Product, architecture and design
documents live in [`docs/`](docs/).

## Retailer UI prototype (`apps/web`)

A high-fidelity, interactive **design prototype** of the retailer PWA. It is not the production app:

- All products, prices, sales and the shop are **illustrative sample data**.
- There is no backend, auth, database or payment. State is kept in this browser's `localStorage`
  (key `restockwise-prototype-v1`) so a refresh keeps your changes.
- Prototype vs production behaviour, the review decisions and open validation questions: [`docs/PROTOTYPE.md`](docs/PROTOTYPE.md).
- "Sync" is **simulated** with a timer. Nothing leaves the browser. The real offline design
  (Dexie/IndexedDB ledger, outbox, idempotent sync) is in `docs/TECHNICAL_ARCHITECTURE.md`.

### Run

Requires Node 22+ and pnpm 10.

```bash
pnpm install
pnpm dev          # http://localhost:3000 → redirects to /home
pnpm typecheck
pnpm test:e2e     # Playwright suite (builds and starts the app on port 3210)
```

First run on a new machine: `cd apps/web && pnpm exec playwright install chromium`. Details in
[`docs/PROTOTYPE.md` §5](docs/PROTOTYPE.md#5-verification).

Simulation controls (offline, sync failure, reset sample data) are under **More → Prototype simulation**.

The app is installable as a PWA (manifest and icons; **More → Install app**). Installing does not make it work offline: there is no service worker yet. See [`docs/PROTOTYPE.md` §2a](docs/PROTOTYPE.md#2a-installation-pwa). Icons are regenerated with `node scripts/generate-icons.mjs` from `apps/web`.

### Deploy (Vercel)

The prototype is a static, client-only Next.js app: no backend, database or environment variables.

| Setting | Value |
|---|---|
| Framework preset | Next.js |
| Root Directory | `apps/web` (keep "Include files outside the root directory" enabled, the default, so the root `pnpm-lock.yaml` and workspace are used) |
| Install command | default (`pnpm install`, detected from the root `pnpm-lock.yaml`) |
| Build command | default (`next build`) |
| Output directory | default (`.next`) |
| Node.js version | 22.x |
| Environment variables | none |

Pages are marked `noindex` because this is a prototype with sample data.
