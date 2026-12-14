# Production Deployment & Operations Guide

> **Deployment Status Boundary**: Deployment automation, cross-origin cookie/CSRF configuration, health readiness checks, and manifests ([render.yaml](../render.yaml), [client/vercel.json](../client/vercel.json)) are prepared and verified locally. Live Neon/Render/Vercel deployment must **only** be marked complete after provisioning your own hosting accounts, entering separate production secrets in each dashboard, running the release migration, and verifying the live HTTPS endpoints.

---

## 1. Architecture & Strict Deployment Order

Deploy strictly in dependency order: **1. Managed PostgreSQL (Neon)** → **2. Backend API Service (Render)** → **3. Frontend SPA (Vercel)**.

- **Separate Credentials**: Production `DATABASE_URL` and `JWT_SECRET` (at least 32 cryptographically random characters) must never reuse local development values.
- **No Wildcard CORS with Credentials**: `CLIENT_ORIGIN` on Render must list exact `https://` frontend origins (comma-separated if supporting a primary domain + custom domain; wildcard `*` is rejected automatically).
- **Controlled Migrations Only**: Production deployments run `npm run release:migrate` (`prisma migrate deploy`) via `preDeployCommand` in [render.yaml](../render.yaml). **Never** run `db:reset`, `prisma migrate reset`, or development fixture `db:seed` against production.

---

## 2. Environment Variables Matrix

| Variable               | Where Configured | Required | Example / Production Value             | Notes                                                           |
| :--------------------- | :--------------- | :------- | :------------------------------------- | :-------------------------------------------------------------- |
| `DATABASE_URL`         | Render (Secret)  | Yes      | `postgresql://...?sslmode=require`     | Pooled Neon connection string; kept strictly server-side        |
| `JWT_SECRET`           | Render (Secret)  | Yes      | Random 32+ char hex/base64 string      | Rotate cleanly on compromise (invalidates old sessions)         |
| `CLIENT_ORIGIN`        | Render (Env)     | Yes      | `https://your-app.vercel.app`          | Exact frontend HTTPS origin(s); no trailing slash               |
| `NODE_ENV`             | Render (Env)     | Yes      | `production`                           | Enables strict rate limits, `trust proxy`, secure defaults      |
| `COOKIE_SECURE`        | Render (Env)     | Yes      | `true`                                 | Marks `gip_token` & `gip_csrf` `Secure` over HTTPS              |
| `COOKIE_SAME_SITE`     | Render (Env)     | Yes      | `none`                                 | Required for cross-origin HTTPS (`vercel.app` ↔ `onrender.com`) |
| `LOG_LEVEL`            | Render (Env)     | Optional | `info`                                 | JSON structured logs with PII/secret redaction                  |
| `ENABLE_STEAM_ADAPTER` | Render (Env)     | Optional | `true` (or `false` if offline)         | Core pages remain 100% functional if `false`                    |
| `STEAM_RATE_LIMIT_MS`  | Render (Env)     | Optional | `1600`                                 | Enforces >=1.6s spacing (~200 req / 5 min Steam cap)            |
| `IMPORT_USER_AGENT`    | Render (Env)     | Optional | `GamingIntelligencePlatform/1.0 (...)` | Identifies metadata sync requests cleanly                       |
| `VITE_API_BASE_URL`    | Vercel (Env)     | Yes      | `https://your-api.onrender.com`        | Public API origin embedded in Vite build; zero secrets          |

---

## 3. Step-by-Step Hosting Provisioning

### Step 1 — Managed PostgreSQL (Neon)

1. Sign in to Neon (`https://console.neon.tech`) and create a dedicated production project (e.g. `gaming-intelligence-prod`, PostgreSQL 16+).
2. Enable Point-in-Time Recovery / automated snapshots per plan retention.
3. Copy the **pooled** PostgreSQL connection string (`?sslmode=require`). Keep **Direct/Non-pooled** URL separately for manual `pg_dump` backups or emergency migrations.
4. From a trusted admin shell (not CI dev fixtures), run one-time schema deploy using the production URL:
   ```powershell
   $env:DATABASE_URL="postgresql://<YOUR_PROD_USER>:<YOUR_PROD_PASSWORD>@<YOUR_NEON_HOST>/<YOUR_PROD_DB>?sslmode=require"
   npm.cmd run release:migrate
   ```
   _(Optional)_ Create your initial moderator/admin account via CLI:
   ```powershell
   npm.cmd --workspace=server run admin:create -- --email=admin@yourdomain.com --password=<STRONG_PASSWORD>
   ```

### Step 2 — Backend Web Service (Render)

1. Connect your GitHub repository in Render (`https://dashboard.render.com`) via **New + → Blueprint** (reads [render.yaml](../render.yaml)) or **New + → Web Service**.
2. Confirm settings from [render.yaml](../render.yaml):
   - **Root Directory**: `.` (repo root)
   - **Build Command**: `npm ci && npm --workspace=server run db:generate && npm --workspace=server run build`
   - **Pre-Deploy Command**: `npm run release:migrate`
   - **Start Command**: `npm --workspace=server run start`
   - **Health Check Path**: `/api/health/ready`
3. Set the `sync: false` secrets/origins in Render Environment: `DATABASE_URL`, `JWT_SECRET`, and temporary `CLIENT_ORIGIN` (update with your exact Vercel URL once Step 3 finishes).
4. Deploy and verify `GET https://<RENDER_URL>/api/health` (`200 OK`) and `GET https://<RENDER_URL>/api/health/ready` (`200 OK`, `database.status === "ok"`).

### Step 3 — Frontend SPA (Vercel)

1. Import the repository in Vercel (`https://vercel.com/new`).
2. Set **Root Directory** to `client` (uses [client/vercel.json](../client/vercel.json) SPA rewrites and security headers).
3. Add Environment Variable `VITE_API_BASE_URL` = `https://<RENDER_URL>` (no trailing slash).
4. Deploy and copy the resulting production HTTPS domain (`https://<PROJECT>.vercel.app`), then update `CLIENT_ORIGIN` in Render to match this exact origin and trigger a Render restart.

---

## 4. Health Monitoring, Logs, Rate Limits & Provider Schedules

- **Health Endpoints**:
  - `GET /api/health` — Lightweight liveness & non-secret env check (`200 OK`).
  - `GET /api/health/ready` — Verifies live PostgreSQL connectivity (`SELECT 1`, latencyMs) and env readiness (`200` when ready, `503` if degraded). Point UptimeRobot / Better Stack 5-minute probes here.
- **Structured Logs & Request Tracing**:
  - Every response sets `X-Request-Id` (`requestLogger.js`); unhandled 5xx responses include `requestId` in JSON errors and redacted JSON logs (`errorHandler.js`) without leaking tokens, passwords, emails, or DB URIs.
- **Production Rate Limits (`NODE_ENV=production`)**:
  - `/api`: `300` requests / 15 min per IP
  - `/api/auth/login` & `/api/auth/register`: `10` requests / 15 min per IP
  - `POST /api/benchmarks/reports`: `15` requests / 15 min per IP
- **Provider Refresh & Outage Resilience**:
  - Steam Storefront sync (`npm --workspace=server run import:steam`) throttles at `STEAM_RATE_LIMIT_MS=1600` (well within Steam's unauthenticated rate limit).
  - Recommended schedule: weekly curated review / Steam requirements refresh (`--dry-run` first) via admin CLI or scheduled GitHub Action. If `ENABLE_STEAM_ADAPTER=false` or Steam is unreachable, all catalog, compatibility, FPS estimation, settings, and community workflows remain fully functional using cached/curated Postgres records with visible `retrievedAt` / stale-data provenance badges.

---

## 5. Backup, Restore & Rollback Procedures

### Manual Logical Backup & Restore (`pg_dump` / `pg_restore`)

Take a snapshot before schema changes or major imports:

```bash
# Backup (custom compressed format, excludes secrets)
pg_dump --format=custom --no-owner --no-acl --file="gip_prod_$(date +%Y%m%d_%H%M).dump" "$PRODUCTION_DATABASE_URL"

# Restore into clean target database
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$TARGET_DATABASE_URL" gip_prod_YYYYMMDD_HHMM.dump
```

For managed Neon databases, you can also restore instantaneously using Neon Branching / Time-Travel Point-in-Time Recovery to a timestamp prior to an incident, then point `DATABASE_URL` in Render to the restored branch endpoint.

### Application Rollback

- **Frontend (Vercel)**: Instant rollback from **Vercel Dashboard → Deployments → Promote Previous Deployment to Production**.
- **Backend (Render)**: **Render Dashboard → Service → Deploys → Rollback to Previous Deploy** (zero-downtime graceful `SIGTERM` disconnects HTTP + Prisma cleanly). If a migration was forward-incompatible, restore the Neon snapshot first before rolling back app code.

---

## 6. Post-Deployment Verification Checklist

- [ ] `curl -fsS https://<RENDER_URL>/api/health` returns `200 OK` with `env.ready: true`.
- [ ] `curl -fsS https://<RENDER_URL>/api/health/ready` returns `200 OK` with `database.status: "ok"`.
- [ ] No `.js.map` files exist in `client/dist/assets/` (`sourcemap: false`), and no secrets exist in built JS assets.
- [ ] On deployed HTTPS frontend: visit `/games`, `/hardware`, `/overview`, `/contribute`; confirm zero mixed-content, CORS, or console errors and deep-link reload works (Vercel SPA rewrite).
- [ ] Register -> sign in -> save hardware profile -> run compatibility evaluation over cross-origin HTTPS; verify `Set-Cookie` carries `HttpOnly; Secure; SameSite=None` and `X-CSRF-Token` succeeds cleanly.
- [ ] Confirm unauthenticated `POST /api/benchmarks/reports` returns `401` and repeated rapid `/api/auth/login` triggers `429 RATE_LIMIT_EXCEEDED`.
