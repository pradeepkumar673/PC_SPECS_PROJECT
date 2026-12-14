# Release Acceptance Checklist (`v1.0` Audit)

Checklist items marked `[x]` are directly verified by automated Vitest unit/API/DB suites, Vite production build, security scans, and Playwright cross-viewport E2E tests. Items marked `[ ]` remain unverified pending user-supplied hosting accounts and live cloud verification.

## 1. Core Experience, Design System & Tamil Localization

- [x] **Home & Design System**: Home hero, `/design-system` showcase, collectible game cards, and RPG stat panels render cleanly (`client/src/test/App.test.jsx`, `client/src/test/DesignSystem.test.jsx`).
- [x] **Tamil Typography Integrity**: Genuine Tamil Unicode labels (`\u0B80-\u0BFF`) render with intact grapheme clusters (`Intl.Segmenter`); zero Japanese/Chinese decorative glyphs appear (`client/src/test/ResilienceAndA11y.test.jsx`, `e2e/quality-security-audit.spec.js`).
- [x] **Controlled Ambient FX & Reduced Motion**: `MoonlitPetals` and `TamilAsciiRain` keep `pointer-events-none`, pause when tab is hidden (`visibilitychange`), and switch to static fallback under `prefers-reduced-motion: reduce` (`client/src/test/ResilienceAndA11y.test.jsx`, `e2e/quality-security-audit.spec.js`).

## 2. Accessibility, Responsiveness & Resilience

- [x] **Responsive Breakpoints & Mobile Layout**: Verified at `1440×900` (desktop), `768×1024` (tablet), and `360×800` (mobile) with zero horizontal overflow across core workflows (`e2e/public-navigation.spec.js`, `e2e/quality-security-audit.spec.js`).
- [x] **Keyboard Navigation & Screen-Reader Landmarks**: `Skip to main content` skip link receives initial `Tab` focus, high-contrast `:focus-visible` outline active, `role="alert"` / `role="status"` / semantic `<main>` and headings verified (`e2e/quality-security-audit.spec.js`).
- [x] **Error Boundaries, Downtime, Slow Network & Empty States**: React `ErrorBoundary` recovery (`Retry View`), HTTP `503` API downtime retry flow, empty catalog honest messaging, and slow-network loading indicator verified (`client/src/test/ResilienceAndA11y.test.jsx`, `e2e/quality-security-audit.spec.js`).

## 3. Domain Intelligence & Provenance

- [x] **Game Catalog & Official Requirements Provenance**: Paginated/searchable `/games` and `/games/:slug` display official minimum & recommended requirements paired with source name and retrieval freshness (`e2e/public-navigation.spec.js`, `server/test/api.test.js`).
- [x] **Exact Laptop SKU Identification & Manual Fallback**: Disambiguates ambiguous family searches (e.g., `Legion 5` → `2` distinct SKUs), surfaces manual hardware builder for unknown SKUs without silent guessing, and persists profiles in PostgreSQL (`e2e/hardware-profiles.spec.js`).
- [x] **Deterministic Compatibility Evaluation**: Component-level CPU/GPU/RAM/storage verdicts with explicit missing-data warnings, correction reporting, and strict requirement disclaimer (`server/test/evaluations.api.test.js`, `e2e/compatibility-evaluation.spec.js`).
- [x] **Evidence-Backed FPS Estimation & Zero-Fabrication**: Enforces `direct_benchmark` > `interpolation` > `model_estimate` > `unavailable`; desktop/laptop/integrated classes strictly isolated; unmeasured titles surface `Unavailable (Insufficient Evidence)` cleanly (`server/test/fpsEstimationEngine.test.js`, `e2e/fps-evaluation.spec.js`).
- [x] **Game-Specific Graphics Settings Recommendations**: Hardware-aware rules generate per-setting profiles, exclude unsupported technologies, recalculate live via backend on priority/setting changes, and omit per-setting fake FPS deltas (`server/test/settingsRecommendationEngine.test.js`, `e2e/settings-recommendation.spec.js`).
- [x] **Laptop Gaming Overview & Variant Comparison**: Computes catalog-scoped `X of Y evaluated games`, excludes unknown runs cleanly from numerator and denominator, discloses evaluation threshold & date, and compares up to 3 variants highlighting missing TGP (`server/test/laptopOverviewEngine.test.js`, `e2e/laptop-overview.spec.js`).
- [x] **Community Benchmarks & Moderated Admin Curation**: Authenticated rate-limited submission (`POST /api/benchmarks/reports`), own-test checklist & `http(s)://` `proofUrl` validation, duplicate/outlier detection, strict `pending` isolation from public FPS until `admin`/`moderator` approval (`POST /api/admin/benchmarks/reports/:id/moderate`) with immutable `ImportAuditLog` (`server/test/benchmarks.api.test.js`, `e2e/community-benchmarks.spec.js`).

## 4. Security, Clean Setup & Production Deployment

- [x] **Security Controls**: `httpOnly` + `SameSite` JWT cookies, double-submit CSRF + `Origin`/`Referer` validation, strict origin allowlist (no wildcard CORS), Helmet CSP/headers, `100kb` body limits, parameterized Prisma queries, alphanumeric password policy, redacted JSON logs, and automated secret scan (`server/test/security.test.js`, `npm run security:scan`).
- [x] **Clean-Clone Verification**: Fresh repository export/clone verified following `README.md` (`npm ci`, `.env` setup, `db:generate`, `db:migrate:deploy`, `db:seed`, `npm run test`, `npm run build`).
- [ ] **Live Managed Hosting Verification (Blocked on Account Credentials)**: Production Neon PostgreSQL, Render Web Service (`/api/health` & `/api/health/ready`), and Vercel SPA live HTTPS URL verification remain unchecked until user supplies hosting accounts and follows [DEPLOYMENT.md](DEPLOYMENT.md).
