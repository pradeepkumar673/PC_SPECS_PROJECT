# API Contract — Gaming Intelligence Platform

All API endpoints are served under `/api`, exchange JSON (`application/json`), validate payloads with Zod, and return consistent structured errors.

## 1. Error Response Envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": []
  }
}
```

## 2. Step 01 Implemented Endpoints

### `GET /api/health`

Returns service availability and non-secret runtime readiness.

- **Auth**: Public
- **Response `200 OK`**:

```json
{
  "status": "ok",
  "service": "gaming-intelligence-api",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-12-14T04:30:00.000Z",
  "uptimeSeconds": 12.4,
  "env": {
    "ready": false,
    "missing": ["DATABASE_URL", "JWT_SECRET"],
    "configured": ["NODE_ENV", "PORT", "CLIENT_ORIGIN"]
  }
}
```

> Note: Secret values are never included in `/api/health` or startup logs.

### `GET /api/health/ready`

Checks live PostgreSQL connectivity (`SELECT 1`) alongside non-secret environment readiness for load-balancer/uptime monitoring (`200 OK` when ready, `503 Service Unavailable` when degraded).

### `GET /api/coverage` (Step 04)

Returns disclosed database counts (`games`, `verifiedGames`, `laptopConfigurations`, `cpus`, `gpus`, `benchmarks`), `lastUpdatedAt`, and source provenance summaries.

### `GET /api/docs/openapi.json` (Step 04)

Returns the live OpenAPI 3.1 JSON specification matching mounted server routes.

---

## 3. Implemented Step 04 Endpoints & Remaining Roadmap Endpoints

### Games & Requirements (Implemented in Step 04)

- `GET /api/games?search=&genre=&page=&limit=&sort=` — Paginated game catalog (`limit <= 50`, `sort` in `title_asc | title_desc | release_desc | updated_desc`) with metadata and requirement availability flags.
- `GET /api/games/:slug` — Game details, genres, artwork metadata, and source provenance.
- `GET /api/games/:id/requirements` — Minimum & recommended requirements with source provenance and freshness timestamp.

### Hardware Lookup (Implemented in Step 04)

- `GET /api/hardware/laptops/search?q=&manufacturer=&page=&limit=&sort=` — Search exact laptop configurations (`sort` in `model_asc | ram_desc | tgp_desc`).
- `GET /api/hardware/laptops/:id` — Full exact laptop configuration details.
- `GET /api/hardware/cpus/search?q=&vendor=&page=&limit=` — Search normalized CPU records.
- `GET /api/hardware/gpus/search?q=&deviceClass=&vendor=&page=&limit=` — Search normalized GPU records (distinct `laptop` / `desktop` / `integrated` classes).

### Compatibility & FPS Evaluations (Implemented in Steps 08–09) & Remaining Planned Endpoints (Steps 10–11)

- `POST /api/evaluations/compatibility` (Step 08)
  - **Body**: `{ laptopConfigurationId? , customSpecs?: { deviceClass?, cpuId?, gpuId?, cpuLabel?, gpuLabel?, ramGb, vramGb?, storageGb?, gpuTgpW?, displayResolution? }, gameId, resolution, targetFps, preference? }` (XOR between `laptopConfigurationId` and `customSpecs`; requires CSRF header when cookie-authenticated).
  - **Output (`201 Created`)**: Stored evaluation ID (`id`), deterministic verdict (`compatibilityCategory`, `compatibilityKey`), rule version (`ruleVersion`), component breakdown (`cpu`, `gpu`, `ram`, `vram`, `storage`), `missingDataWarnings`, `rationale`, `limitations`, `evidenceReferences`, resolution/target-FPS context, and `fpsEstimate.status = "unavailable"` (since system requirements do not establish FPS).
- `POST /api/evaluations/fps` (Step 09)
  - **Body**: `{ laptopConfigurationId?, customSpecs?, gameId, resolution, targetFps, preset?, upscaling?, frameGeneration?, gameVersion? }`.
  - **Output (`201 Created`)**: Strict 4-tier benchmark lookup (`direct_benchmark` -> `interpolation` -> `model_estimate` -> `unavailable`), `fpsRange`, `averageFps`, `low1PercentFps` (measured only; `null` for predictions), `confidence`, `sampleCount`, `isMeasured`, `matchExplanation`, `testConditionDifferences`, `dataFreshness`, `sourceReferences`, `caveats`, `qualityAudit`, and `matrix` across resolutions/presets.
- `GET /api/games/:id/benchmarks` (Step 09)
  - **Output (`200 OK`)**: Quality-audited public benchmark rows for the game (`verificationStatus`, GPU `deviceClass`, TGP, source attribution) plus `qualityAudit` counts (`totalInspected`, `acceptedCount`, `flaggedCount`, `flagsByType`).
- `GET /api/evaluations/:id` (Step 08–09)
  - **Output (`200 OK`)**: Retrieves the persisted evaluation with its stored input snapshot, rule/engine version, warnings, and provenance references (`401`/`403` enforced if owned by a different user).
- `POST /api/evaluations/settings` (Step 10)
  - **Body**: `{ laptopConfigurationId?, customSpecs?, gameId, resolution, targetFps, preference?, preset?, overrides? }`.
  - **Output (`201 Created`)**: Full per-game settings profile with confidence per setting, rationale, evidence benchmark IDs, rule version, excluded unsupported technologies (e.g., DLSS/FrameGen/RayTracing on incompatible GPUs), rendered vs frame-generated FPS notes, and heuristic-baseline labels when evidence is absent.
- `GET /api/games/:id/settings` (Step 10)
  - **Output (`200 OK`)**: Game-specific settings catalog (`settingKey`, `displayName`, `settingType`, `allowedValuesJson`, `performanceImpact`, `visualImpact`, `ruleVersion`).
- `GET /api/evaluations/laptop/:configurationId/overview?catalog=&genre=&resolution=&targetFps=&preset=&policy=` (Step 11)
  - **Output (`200 OK`)**: Complete laptop hardware identity & missing fields, catalog/genre scope disclosure, user-configurable threshold policy (`strict_target` | `include_compromises`), `X of Y evaluated games` percentage (`unknownCount` excluded from both numerator & denominator), grouped lists (`meets_target`, `playable_with_compromises`, `below_target`, `insufficient_data`), sources, and evaluation timestamp.
- `GET /api/evaluations/laptops/compare?ids=id1,id2&resolution=&targetFps=&preset=&genre=&policy=` (Step 11)
  - **Output (`200 OK`)**: Side-by-side comparison across 2–4 laptop SKUs (`hardwareMatrix`, `gameDifferences`, missing-data diffs, and no synthetic single score).

### Authentication (Implemented in Step 04)

- `POST /api/auth/register` — Create standard `user` account (`displayName`, `email`, `password`). Client-supplied `role` is ignored; sets `httpOnly` `gip_token` JWT cookie and `gip_csrf` cookie, returning `{ data: { user, csrfToken } }`.
- `POST /api/auth/login` — Authenticate user and issue `httpOnly` `gip_token` + `gip_csrf` cookies. Rate-limited.
- `POST /api/auth/logout` — Clear session cookies (requires `X-CSRF-Token` header when authenticated via cookie).
- `GET /api/auth/me` — Return authenticated user profile (`401` if unauthenticated).

### User Hardware Profiles (Implemented in Step 04; UI in Step 07)

Cookie-authenticated state-changing requests (`POST`, `PATCH`, `DELETE`) require matching `X-CSRF-Token` header and `gip_csrf` cookie.

- `GET /api/profiles/hardware` — List current user's saved hardware profiles.
- `POST /api/profiles/hardware` — Save a laptop configuration or validated custom spec profile.
- `PATCH /api/profiles/hardware/:id` — Update owned hardware profile (`403` if owned by another user).
- `DELETE /api/profiles/hardware/:id` — Delete owned hardware profile (`403` if owned by another user).

### Community Benchmark Reports & Moderation (Implemented in Step 12)

- `GET /api/benchmarks/community` — Public feed of approved `COMMUNITY_SUBMISSIONS` benchmark samples + test-variance disclosure.
- `POST /api/benchmarks/reports` — Authenticated user submits structured benchmark report (`moderationStatus = pending`, checklist confirmed, optional untrusted `proofUrl` validated without server fetch, duplicate/extreme flags recorded). Rate-limited.
- `GET /api/benchmarks/reports/mine` — List current user's submitted reports, duplicate/outlier flags, and moderation status/notes.
- `POST /api/benchmarks/reports/:id/flag` — Authenticated abuse/suspicious report flag (`reportedAbuseCount`).
- `GET /api/admin/benchmarks/reports?status=pending|approved|rejected|all` — Role-gated (`admin` | `moderator`, `403` otherwise) moderation queue + `ImportAuditLog` audit trail.
- `POST /api/admin/benchmarks/reports/:id/moderate` — Role-gated (`admin` | `moderator`) approve/reject with mandatory reason; approval preserves an individual `GameBenchmark` sample with `COMMUNITY_SUBMISSIONS` attribution and writes an `ImportAuditLog`.
