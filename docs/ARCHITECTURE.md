# System Architecture — Gaming Intelligence Platform

## 1. Architectural Overview

The project is structured as an npm workspace monorepo separating the browser client (`client/`) and REST API server (`server/`), supported by project documentation (`docs/`) and CI automation (`.github/workflows/ci.yml`).

```
+-----------------------------------+        HTTPS / JSON         +-----------------------------------+
|  Client (React + Vite + Tailwind) |  <----------------------->  |  Server (Node.js + Express)       |
|  - React Router + Zustand         |     httpOnly JWT Cookies    |  - Zod Request Validation         |
|  - React Hook Form + Zod          |     Vite Proxy (/api)       |  - Compatibility & FPS Engines    |
|  - Recharts (Step 09+)            |                             |  - Auth (bcrypt + JWT cookies)    |
+-----------------------------------+                             +-----------------+-----------------+
                                                                                    |
                                                                                    | Prisma ORM (Step 02+)
                                                                                    v
                                                                  +-----------------------------------+
                                                                  |  PostgreSQL (Normalized Schema)   |
                                                                  |  - Hardware / Games / Benchmarks  |
                                                                  |  - Provenance / Audits / Users    |
                                                                  +-----------------------------------+
```

## 2. Finalized Technical Baseline

| Layer              | Technology                                             | Purpose                                        | Introduced In                |
| :----------------- | :----------------------------------------------------- | :--------------------------------------------- | :--------------------------- |
| Frontend           | React 19 + Vite + JavaScript + Tailwind CSS v4         | Responsive UI                                  | Step 01                      |
| Routing & State    | React Router + Zustand                                 | Multi-page navigation & modest client state    | Step 01 (wired Step 05+)     |
| Forms & Validation | React Hook Form + Zod                                  | Client-side validated forms                    | Step 01 (wired Step 07+)     |
| Charts             | Recharts                                               | FPS distribution & capability charts           | Step 09 / 11                 |
| UI Effects         | OriginKit (`moonlit-petals`, `ascii-rain`), Sakuga VFX | Controlled hero/analysis visual identity       | Step 05 / 06                 |
| Backend            | Node.js + Express 5                                    | REST API and domain engines                    | Step 01                      |
| Database           | PostgreSQL + Prisma                                    | Normalized relational persistence & migrations | Step 02                      |
| Authentication     | JWT (`httpOnly` cookies) + `bcrypt`                    | User accounts, saved profiles, moderation      | Step 04                      |
| Testing            | Vitest + Supertest + Playwright                        | Unit, API integration, and E2E tests           | Step 01 (Playwright Step 13) |
| Hosting            | Vercel (client), Render (API), Neon/Managed PostgreSQL | Production deployment                          | Step 14                      |
| Caching            | In-process memory cache initially                      | Avoid premature Redis complexity               | Step 04 / 13                 |

## 3. Target Monorepo Folder Structure

```text
PC_SPECS_PROJECT/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Lint, format check, tests, and build CI pipeline
├── client/
│   ├── public/                    # Static assets & Tamil fonts (Step 05+)
│   ├── src/
│   │   ├── api/                   # Axios client & API modules
│   │   ├── components/            # Design system & domain UI components
│   │   ├── pages/                 # Route views (Step 05+)
│   │   ├── store/                 # Zustand stores
│   │   ├── styles/                # Tailwind & design tokens
│   │   ├── test/                  # Client unit/component tests
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── prisma/                    # Schema, migrations, and seed scripts (Step 02+)
│   ├── src/
│   │   ├── config/                # Env validation & runtime config
│   │   ├── controllers/           # HTTP handlers (Step 04+)
│   │   ├── integrations/          # Lawful external data adapters (Step 03+)
│   │   ├── middleware/            # Auth, validation, error handling, rate limits
│   │   ├── routes/                # Express routers
│   │   ├── services/              # Compatibility, FPS, settings, overview engines
│   │   ├── app.js                 # Express app factory (testable without listen)
│   │   └── index.js               # Server entrypoint & env startup checks
│   ├── test/                      # Vitest + Supertest API/unit tests
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── PRODUCT_SPEC.md
│   ├── ARCHITECTURE.md
│   ├── DATA_POLICY.md
│   ├── API_CONTRACT.md
│   └── ROADMAP.md
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierrc
├── .prettierignore
├── eslint.config.js
├── package.json
└── README.md
```

## 4. Environment & Security Boundaries

- Secrets (`DATABASE_URL`, `JWT_SECRET`) live exclusively in local `.env` files (gitignored) or platform secret stores.
- Server startup verifies expected environment variables and reports missing variables by name only — never printing secret values.
- Step 02 introduces the normalized PostgreSQL schema (`server/prisma/schema.prisma`), SQL migrations with PostgreSQL enums and `CHECK` constraints, and an idempotent development-sample seed (`server/prisma/seed.js`). When running database commands or integration tests, configure a valid local `DATABASE_URL` in `server/.env`.

## 5. Database Architecture & ER Diagram (Step 02)

### Normalization & Data Separation Rules

- **Hardware hierarchy**: `Manufacturer` -> `LaptopFamily` -> `LaptopConfiguration` are strictly normalized so family marketing names are never treated as exact hardware configurations.
- **GPU class separation**: `GPU.deviceClass` (`laptop` | `desktop` | `integrated`) is part of `@@unique([normalizedModelKey, deviceClass])` so laptop and desktop variants of identically named GPUs never collide.
- **Provenance & raw payload isolation**: `DataSource` and `SourceRecord` store source URL, retrieval timestamp, license notes, external ID, raw payload hash, and `rawPayloadJson` separately from curated normalized tables, while `ImportAuditLog` tracks import execution summaries.
- **Check constraints**: `server/prisma/migrations/20261214000000_init/migration.sql` enforces PostgreSQL `CHECK` constraints on positive core/thread counts (`threads >= cores`), clock relationships, non-negative VRAM, valid TGP ranges, positive RAM/storage, and positive FPS / `low1PercentFps <= averageFps`.

```mermaid
erDiagram
    Manufacturer ||--o{ LaptopFamily : "produces"
    LaptopFamily ||--o{ LaptopConfiguration : "groups"
    CPU ||--o{ LaptopConfiguration : "powers"
    GPU ||--o{ LaptopConfiguration : "renders"

    DataSource ||--o{ SourceRecord : "tracks"
    DataSource ||--o{ ImportAuditLog : "audits"
    DataSource ||--o{ GameRequirement : "sources"
    DataSource ||--o{ GameBenchmark : "evidences"

    Game ||--o{ GameRequirement : "has"
    Game ||--o{ GameBenchmark : "measured_in"
    Game ||--o{ GameSettingProfile : "exposes"
    Game ||--o{ SettingRecommendationRule : "recommends"

    GPU ||--o{ GameBenchmark : "tested_on"
    CPU ||--o{ GameBenchmark : "paired_with"
    LaptopConfiguration ||--o{ GameBenchmark : "observed_on"

    User ||--o{ UserHardwareProfile : "saves"
    User ||--o{ CompatibilityEvaluation : "requests"
    User ||--o{ CommunityBenchmarkReport : "submits"
    LaptopConfiguration ||--o{ UserHardwareProfile : "referenced_by"
    LaptopConfiguration ||--o{ CompatibilityEvaluation : "evaluated_in"
    Game ||--o{ CompatibilityEvaluation : "evaluated_for"
    Game ||--o{ CommunityBenchmarkReport : "reported_for"
    CPU ||--o{ CommunityBenchmarkReport : "reported_cpu"
    GPU ||--o{ CommunityBenchmarkReport : "reported_gpu"
```
