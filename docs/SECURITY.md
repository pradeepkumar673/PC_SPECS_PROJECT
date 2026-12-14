# Security, Privacy, Dependency Audit & Environment Review

This document records the Step 13 security review, defensive controls, environment audit, and accepted dependency advisories for the Gaming Intelligence Platform.

## 1. Web & API Security Controls

- **Authentication & Sessions**: `bcrypt` password hashing, signed `httpOnly` `gip_token` JWT cookies (`SameSite=Lax`, `Secure` enabled in production via `COOKIE_SECURE=auto`), and strict role validation from the live database (`requireRole('admin', 'moderator')`). Admin elevation is never exposed via registration or public endpoints.
- **CSRF & CORS Protection**: Exact origin allowlist (`CLIENT_ORIGIN`) with `credentials: true` (never wildcard `*`). Every state-changing request checks `Origin` / `Referer` against `allowedOrigins` and enforces double-submit `gip_csrf` cookie matching `X-CSRF-Token` using `crypto.timingSafeEqual`.
- **Security Headers & Body Bounds**: Strict `helmet` policy (`default-src 'none'`, `frame-ancestors 'none'`, `Cross-Origin-Resource-Policy: same-site`, `Referrer-Policy: strict-origin-when-cross-origin`), `x-powered-by` disabled, and `100kb` payload limit on JSON and URL-encoded bodies.
- **Input Validation & Injection Defenses**: All API endpoints validate params/query/body via strict Zod schemas with explicit string/number/collection bounds. All database queries use parameterized Prisma ORM queries (zero `$queryRawUnsafe` / `$executeRawUnsafe`). React renders escaped text nodes with zero `dangerouslySetInnerHTML`.
- **SSRF Prevention**: Community `proofUrl` values require valid `http://` or `https://` syntax and are stored as unexecuted reference strings—never fetched server-side.
- **Rate Limiting & Password Policy**: Baseline API limiter (`300` req / 15 min), strict auth limiter (`10` req / 15 min on `/login` & `/register`), and community benchmark submission limiter (`15` req / 15 min). Registration enforces `8..128` characters containing both letters and numbers.
- **Safe Structured Logging**: `server/src/utils/logger.js` scrubs sensitive keys (`password`, `token`, `csrfToken`, `jwt`, `secret`, `cookie`, `authorization`, `database_url`, `email`, etc.), masks bearer/DB credential substrings, and strips `\r`/`\n` to prevent log injection.

## 2. Environment Variable Audit

All unused variables (`ENABLE_PCGW_ADAPTER`, `PCGW_NONCOMMERCIAL_ACK`) were removed from `.env.example` and `server/.env.example`. Active runtime/script variables:

- **Server (`server/.env`)**: `NODE_ENV`, `PORT`, `CLIENT_ORIGIN`, `COOKIE_SECURE`, `DATABASE_URL`, `JWT_SECRET`, `ENABLE_STEAM_ADAPTER`, `STEAM_RATE_LIMIT_MS`, `IMPORT_USER_AGENT`
- **Client (`client/.env`)**: `VITE_API_BASE_URL`
- **Test runner (`CI`/local)**: `REQUIRE_DB_TESTS`

## 3. Dependency Audit & Accepted Advisories (`npm audit`)

Evaluated after Step 13 (`npm audit --omit=dev` and full workspace audit):

- **`zod` (`<4.6.6`, High — `GHSA-mrhx-c7xc-m3w5`)**: Remediated at `zod@3.24.2` by bounding all Zod string/array/record inputs (`<= 32` overrides keys, explicit `.max()` caps) paired with `100kb` request body limits, avoiding a breaking v3-to-v4 migration prior to release.
- **`prisma` / `@prisma/config` (`deepmerge-ts`, `effect`, High — `devDependency` CLI only)**: Build/migration CLI tooling only; does not ship in Express runtime handlers (`@prisma/client`). Tracked for planned `prisma@7.x` major upgrade post-release.
- **`vitest` / `@vitest/mocker` / `tinypool` (Critical/Moderate — `devDependency` test runner only)**: Executes solely in local/CI test processes, not in production runtime.
