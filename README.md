# Gaming Intelligence Platform

A transparent, provenance-backed PC & laptop gaming intelligence web application. Evaluate exact laptop SKUs (down to GPU `deviceClass` and GPU TGP) or custom manual builds against official game requirements, inspect evidence-backed FPS estimation ranges without synthetic fabrication, tune game-specific graphics recommendations, compare laptop performance side by side, and review moderated community benchmarks.

---

## Key Capabilities

- **Exact Laptop & Hardware Studio (`/hardware`)**: Disambiguates laptop families (`Legion 5` → exact SKUs with RAM, TGP, display) vs manual config builder (`unverified` badge, zero silent guessing), saved per-user in PostgreSQL.
- **Deterministic Compatibility Engine (`/games/:slug`, `/evaluations/:id`)**: Component-level verdicts (CPU, GPU/VRAM, RAM, Storage) with explicit requirement disclaimers—official specs never invent expected FPS.
- **Strict-Evidence FPS Intelligence**: Ranks `direct_benchmark` → transparent `interpolation` → calibrated empirical `model_estimate` → honest `unavailable` (`Zero benchmark observations...`). Strictly isolates `laptop`, `desktop`, and `integrated` GPUs.
- **Game-Specific Graphics Settings Recommender**: Backend capability rules exclude unsupported features (e.g., DLSS on non-NVIDIA / FSR/RT heuristics) and adjust live on priority or manual setting tweaks.
- **Laptop Gaming Overview (`/overview`)**: Reports catalog-scoped `X of Y evaluated games`, omits unmeasured titles cleanly from both numerator and denominator, and compares up to 3 variants highlighting missing TGP.
- **Community Benchmark Contributions & Moderation (`/contribute`)**: Rate-limited structured reports remain isolated in `pending` until an `admin`/`moderator` approves or rejects them with mandatory reason and immutable `ImportAuditLog`.
- **Tamil-English RPG Design System (`/design-system`)**: Ink-wash & brass palette with authentic Tamil script (`Noto Sans Tamil` / `Noto Serif Tamil`), grapheme-safe `TamilAsciiRain`, and reduced-motion-aware `MoonlitPetals`.

---

## Documentation

- [Product Specification](docs/PRODUCT_SPEC.md)
- [System Architecture & ER Diagram](docs/ARCHITECTURE.md)
- [Data Integrity & Provenance Policy](docs/DATA_POLICY.md)
- [Data Coverage & Counts](docs/DATA_COVERAGE.md)
- [API Contract](docs/API_CONTRACT.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [Security & Dependency Audit](docs/SECURITY.md)
- [Production Deployment Guide](docs/DEPLOYMENT.md)
- [Operations & Incident Runbook](docs/RUNBOOK.md)
- [Release Acceptance Checklist](docs/ACCEPTANCE.md)
- [15-Step Roadmap](docs/ROADMAP.md)

---

## Tech Stack

- **Frontend**: React 19, Vite 6 (route-level code splitting, `sourcemap: false`), React Router 7, Tailwind CSS v4, Axios, Zustand, React Hook Form, Zod, Recharts, Lucide Icons
- **Backend**: Node.js (`>=20`), Express 5, Prisma ORM (`6.19.3`), PostgreSQL (`>=15`), Zod, Helmet, CORS, `cookie-parser`, `express-rate-limit`, `bcrypt`, `jsonwebtoken`
- **Testing & CI**: ESLint, Prettier, Vitest, Supertest, Testing Library, Playwright (`desktop-chromium`, `tablet-chromium`, `mobile-chromium`), GitHub Actions CI

---

## Clean-Clone Setup & Local Run

### Prerequisites

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`
- PostgreSQL `>= 15` running locally (or Docker/managed instance)

### 1. Install Dependencies

```bash
npm ci
```

_(or `npm install`)_

### 2. Configure Environment Variables

Copy the templates and configure your local `DATABASE_URL` and `JWT_SECRET` (at least 32 characters; never commit `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

> **Windows PowerShell**:
>
> ```powershell
> Copy-Item server\.env.example server\.env
> Copy-Item client\.env.example client\.env
> ```

Key variables (`server/.env` & `client/.env`):

- Server: `NODE_ENV`, `PORT`, `LOG_LEVEL`, `CLIENT_ORIGIN`, `COOKIE_SECURE`, `COOKIE_SAME_SITE`, `DATABASE_URL`, `JWT_SECRET`, `ENABLE_STEAM_ADAPTER`, `STEAM_RATE_LIMIT_MS`, `IMPORT_USER_AGENT`
- Client: `VITE_API_BASE_URL`

### 3. Initialize Database & Seed Development Sample Fixtures

```bash
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

### 4. Start Development Servers

Starts Express API (`http://localhost:5000`) and Vite client (`http://localhost:5173`):

```bash
npm run dev
```

---

## Available Scripts

- `npm run dev` — Start both API server and Vite dev client
- `npm run build` — Build production client bundle (`client/dist/`) and verify server JS syntax
- `npm run lint` / `npm run format:check` — Run ESLint and Prettier verification
- `npm run security:scan` — Scan repository files for accidental secrets or unsafe HTML/raw SQL patterns
- `npm run security:audit` — Audit production runtime dependencies (`npm audit --omit=dev`)
- `npm run test` — Run all server and client Vitest suites (`REQUIRE_DB_TESTS=1` enforces live PostgreSQL integration tests)
- `npm run test:e2e` — Run cross-viewport Playwright E2E suite
- `npm run db:generate` / `npm run db:migrate:deploy` / `npm run release:migrate` — Generate Prisma client and deploy pending SQL migrations cleanly
- `npm run db:seed` / `npm run db:reset` — Run idempotent development sample seed / dev database reset (never run in production)
- `npm --workspace=server run import:steam -- --appids=730 --dry-run` — Validate/import Steam Store metadata & official requirements
- `npm --workspace=server run import:manual -- --kind=cpus --file=data/templates/cpus.template.json --dry-run` — Validate/import curated hardware or benchmark CSV/JSON datasets
- `npm --workspace=server run curate -- --entity=LaptopConfiguration --id=<id> --status=verified` — Admin CLI curation for uncertain records
- `npm --workspace=server run admin:create -- --email=admin@example.com --password=<STRONG_PASSWORD>` — Provision local/prod `admin` or `moderator` accounts safely via CLI

---

## Scope Boundaries & Honest Limitations

- **Curated Development Baseline**: The repository ships with illustrative development sample fixtures (`1` sample game, `3` sample laptop SKUs, `0` measured benchmarks) rather than a redistributed commercial benchmark corpus. See [DATA_COVERAGE.md](docs/DATA_COVERAGE.md).
- **Zero-Fabrication Guarantee**: Unsupported games/GPUs explicitly display `Unavailable (Insufficient Evidence)` rather than extrapolating fake FPS from synthetic benchmark scores.
- **Production Hosting**: Render, Neon, and Vercel configurations ([render.yaml](render.yaml), [client/vercel.json](client/vercel.json), [DEPLOYMENT.md](docs/DEPLOYMENT.md)) are prepared and verified locally; live cloud URLs require connecting your own hosting accounts.
