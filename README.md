# Gaming Intelligence Platform

A responsive gaming hardware intelligence platform for evaluating exact laptop configurations against PC games, producing transparent component-level compatibility assessments, benchmark-backed FPS ranges, and game-specific graphics recommendations.

> **Current Stage**: Step 12 of 15 — Community Benchmark Contributions (`/contribute`), Pending Moderation Isolation, Duplicate/Abuse Screening, and Audited Admin Curation.

## Documentation

- [Product Specification](docs/PRODUCT_SPEC.md)
- [System Architecture & ER Diagram](docs/ARCHITECTURE.md)
- [Data Integrity & Provenance Policy](docs/DATA_POLICY.md)
- [API Contract](docs/API_CONTRACT.md)
- [15-Step Roadmap](docs/ROADMAP.md)

## Tech Stack (Step 02 Baseline)

- **Frontend**: React 19, Vite, JavaScript, Tailwind CSS v4, React Router, Axios, Zustand, React Hook Form, Zod, Recharts (`^3.11.3`)
- **Backend**: Node.js, Express 5, Prisma (`6.19.3`), PostgreSQL (`pg`), Zod, Helmet, CORS, Dotenv
- **Tooling & Testing**: ESLint, Prettier, Vitest, Supertest, Testing Library, Playwright, GitHub Actions CI

## Local Setup

### Prerequisites

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`
- PostgreSQL `>= 15` (running locally or managed instance)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment templates and set your local `DATABASE_URL` and `JWT_SECRET` (never commit `.env` files):

```bash
# Server environment
cp server/.env.example server/.env

# Client environment
cp client/.env.example client/.env
```

> On Windows PowerShell:
>
> ```powershell
> Copy-Item server\.env.example server\.env
> Copy-Item client\.env.example client\.env
> ```

### 3. Initialize Database & Seed Development Sample Data

```bash
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

### 4. Run Development Servers

Starts both the Express API (`http://localhost:5000`) and the Vite React client (`http://localhost:5173`):

```bash
npm run dev
```

### 5. Available Scripts

- `npm run dev` — Start both server and client in watch mode
- `npm run build` — Build client bundle and verify server syntax
- `npm run lint` — Run ESLint across all workspaces
- `npm run format` — Format codebase with Prettier
- `npm run format:check` — Verify Prettier formatting
- `npm run test` — Run server and client Vitest test suites
- `npm run test:e2e` — Run cross-viewport Playwright E2E and accessibility audit
- `npm run security:scan` — Scan repository source for accidental secrets or unsafe patterns
- `npm run security:audit` — Run production dependency vulnerability audit (`npm audit --omit=dev`)
- `npm run db:generate` — Generate Prisma Client
- `npm run db:migrate` — Run interactive `prisma migrate dev`
- `npm run db:migrate:deploy` — Apply pending Prisma SQL migrations
- `npm run db:seed` — Run idempotent development-sample seed
- `npm run db:reset` — Reset development database and re-run migrations/seed (development only)
- `npm run db:studio` — Open Prisma Studio database browser
- `npm --workspace=server run import:steam -- --appids=730 --dry-run` — Validate/import Steam Store metadata & official requirements
- `npm --workspace=server run import:manual -- --kind=cpus --file=data/templates/cpus.template.csv --dry-run` — Validate/import curated CPU, GPU, laptop, or benchmark CSV/JSON files
- `npm --workspace=server run curate -- --entity=LaptopConfiguration --id=<id> --status=verified` — Admin CLI curation for uncertain records
- `npm --workspace=server run admin:create -- --email=admin@example.com --password=...` — Protected local CLI admin/moderator creation (public registration never grants admin)
