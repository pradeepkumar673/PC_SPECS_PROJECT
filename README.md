# Gaming Intelligence Platform

A responsive gaming hardware intelligence platform for evaluating exact laptop configurations against PC games, producing transparent component-level compatibility assessments, benchmark-backed FPS ranges, and game-specific graphics recommendations.

> **Current Stage**: Step 01 of 15 — Repository Foundation, Product Contract, and CI.

## Documentation

- [Product Specification](docs/PRODUCT_SPEC.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Data Integrity & Provenance Policy](docs/DATA_POLICY.md)
- [API Contract](docs/API_CONTRACT.md)
- [15-Step Roadmap](docs/ROADMAP.md)

## Tech Stack (Step 01 Baseline)

- **Frontend**: React 19, Vite, JavaScript, Tailwind CSS v4, React Router, Axios, Zustand, React Hook Form, Zod
- **Backend**: Node.js, Express 5, Zod, Helmet, CORS, Dotenv
- **Tooling & Testing**: ESLint, Prettier, Vitest, Supertest, Testing Library, GitHub Actions CI
- _(PostgreSQL + Prisma are introduced in Step 02; charts and E2E Playwright are introduced in later steps.)_

## Local Setup

### Prerequisites

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment templates and adjust values locally (never commit `.env` files):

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

### 3. Run Development Servers

Starts both the Express API (`http://localhost:5000`) and the Vite React client (`http://localhost:5173`):

```bash
npm run dev
```

### 4. Available Scripts

- `npm run dev` — Start both server and client in watch mode
- `npm run build` — Build client bundle and verify server syntax
- `npm run lint` — Run ESLint across all workspaces
- `npm run format` — Format codebase with Prettier
- `npm run format:check` — Verify Prettier formatting
- `npm run test` — Run server and client Vitest test suites
