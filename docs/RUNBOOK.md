# Operations & Incident Response Runbook

Quick-reference operational procedures for the Gaming Intelligence Platform. See also [DEPLOYMENT.md](DEPLOYMENT.md) and [SECURITY.md](SECURITY.md).

---

## 1. Deployment & Controlled Migrations

1. **Order of Operations**: Database (Neon) → Backend API (Render) → Frontend SPA (Vercel).
2. **Release Migration Command**:
   ```bash
   npm run release:migrate   # runs: prisma migrate deploy
   ```
   **Never** execute `npm run db:reset`, `prisma migrate reset`, or development fixture `npm run db:seed` against production.
3. **Health Verification**:
   - `GET /api/health` → Liveness & non-secret env check (`200 OK`).
   - `GET /api/health/ready` → Live PostgreSQL connectivity (`SELECT 1` + latencyMs; `200` when ready, `503` when DB/env is degraded).
   - Every response header carries `X-Request-Id` for log correlation.

---

## 2. Backup & Restore

### Manual `pg_dump` / `pg_restore`

```bash
# Before schema changes or bulk imports:
pg_dump --format=custom --no-owner --no-acl --file="gip_prod_$(date +%Y%m%d_%H%M).dump" "$PRODUCTION_DATABASE_URL"

# Restore cleanly into target PostgreSQL database:
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$TARGET_DATABASE_URL" gip_prod_YYYYMMDD_HHMM.dump
```

### Managed Neon Point-in-Time Restore

1. In Neon Console → **Branches**, create a branch anchored to a timestamp immediately before the incident.
2. Point `DATABASE_URL` in Render to the restored branch endpoint and verify `GET /api/health/ready`.

---

## 3. Rotating `JWT_SECRET` (Planned or Incident Response)

1. Generate a fresh cryptographically random >=32-char secret (`openssl rand -hex 32`).
2. Update `JWT_SECRET` in Render → **Environment** and click **Save Changes** (triggers clean rolling restart with `SIGTERM` drain).
3. All active `gip_token` user sessions invalidate immediately; users simply sign in again (stateless rotation, zero DB lock).

---

## 4. Provider Outage & Stale-Data Handling

- **Steam Storefront API Outage / Rate Limit (`429` / `5xx`)**:
  - Set `ENABLE_STEAM_ADAPTER=false` in Render Environment (or skip `import:steam` cron).
  - The core web app remains 100% functional using stored curated/PostgreSQL records.
- **Stale Game / Benchmark Data**:
  - Responses include `retrievedAt` / `observedAt` freshness timestamps and flag runs older than threshold (`stale_game_version` / build mismatch in [fpsEstimationEngine.js](../server/src/domain/fpsEstimationEngine.js)).
  - Run `npm --workspace=server run import:steam -- --appids=<LIST> --dry-run` first to validate deltas before applying production syncs.

---

## 5. Community Benchmark Moderation & Abuse Escalation

1. Privileged users (`admin` or `moderator` provisioned strictly via server CLI `npm --workspace=server run admin:create`) review `/contribute` → **Moderation Queue**.
2. Inspect automated `duplicateFlag`, `suspiciousFlags`, device class, TGP, and untrusted `proofUrl` (open links in an isolated browser; **never** fetch user `proofUrl` values from backend servers).
3. Record a mandatory audit reason (`>= 3` characters) when clicking **Approve** or **Reject**; each decision writes an immutable `ImportAuditLog` record.
4. For severe spam/abuse spikes, verify `submissionLimiter` (`15` req / 15 min per IP in production) and reject suspicious clusters with a clear audit note.

---

## 6. Rollback & Troubleshooting

| Symptom                                                         | Likely Cause                                                                    | Resolution                                                                                                                                                           |
| :-------------------------------------------------------------- | :------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth works on localhost but fails on deployed HTTPS (`401`)** | Cross-origin `SameSite=Lax` or mismatched `CLIENT_ORIGIN` / `VITE_API_BASE_URL` | Confirm Render has `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`, and exact `CLIENT_ORIGIN=https://<vercel-domain>` (no trailing slash).                             |
| **State-changing requests fail with `403 Forbidden`**           | Origin/Referer mismatch or missing `X-CSRF-Token`                               | Confirm `CLIENT_ORIGIN` includes exact browser origin and Axios sends `X-CSRF-Token` from `/auth/me`, `/login`, or `/register`.                                      |
| **`GET /api/health/ready` returns `503 degraded`**              | Neon paused/unreachable or missing env var                                      | Check `missing` array in response JSON (no secrets shown) and inspect Neon branch / `DATABASE_URL` SSL flags (`?sslmode=require`).                                   |
| **`429 RATE_LIMIT_EXCEEDED`**                                   | Traffic spike or repeated login/report attempts                                 | Expected guardrail (`10` auth / `15` benchmark / `300` general reqs per 15 min in production).                                                                       |
| **Bad code deploy**                                             | Regression after push                                                           | Trigger **Vercel → Promote Previous Deployment** and **Render → Rollback to Previous Deploy** (restore Neon branch first if migration broke backward compatibility). |
