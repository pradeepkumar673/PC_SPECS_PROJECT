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
- Step 01 intentionally defers Prisma/PostgreSQL connection enforcement until Step 02 introduces the schema and migrations, allowing `GET /api/health` and CI checks to run cleanly during Step 01.
