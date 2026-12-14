# Data Integrity & Provenance Policy

## 1. Non-Negotiable Principles

1. **Lawful Acquisition Only**: Never scrape websites against their Terms of Service, bypass rate limits, circumvent authentication/CAPTCHAs, or redistribute third-party datasets without verifying license compatibility.
2. **External Adapters Are Not Source of Truth**: External providers (e.g., Steam Store `appdetails`, licensed benchmark CSV/JSON imports) enter through normalized adapters (`server/src/integrations/`). Normalize into the platform schema, validate units, deduplicate by stable IDs, and retain raw payload hashes separately from curated values.
3. **Zero Fabrication**: Never invent laptop specs, GPU TGP, game requirements, benchmark FPS values, or coverage counts. Missing data must surface an explicit incomplete-data state prompting user confirmation.
4. **Requirements Are Not Benchmarks**: Official minimum and recommended system requirements describe vendor baselines, not measured frame rates. Never derive precise FPS outputs directly from requirement text.
5. **Exact Hardware Distinction**: Keep `Manufacturer`, `LaptopFamily`, and `LaptopConfiguration` distinct. Keep `laptop`, `desktop`, and `integrated` GPU device classes separate, and track `gpuTgpW` whenever available.

## 2. Provenance & Freshness Metadata

Every imported or curated record must link to a `DataSource` and `SourceRecord` (introduced in Step 02):

- `sourceName`: Human-readable publisher/provider name.
- `sourceUrl`: Canonical reference URL.
- `licenseNotes`: Permitted usage and redistribution constraints.
- `retrievedAt`: ISO-8601 UTC retrieval timestamp.
- `externalId`: Stable provider identifier (e.g., Steam `appId`).
- `rawPayloadHash`: Cryptographic hash of raw source payload for auditability and idempotent updates.

## 3. Benchmark & Estimation Transparency

Every `GameBenchmark` record must preserve its exact test conditions:

- Game title and `gameVersion` / build (if known)
- Exact GPU variant, `deviceClass` (`laptop` / `desktop` / `integrated`), and `gpuTgpW` (if known)
- CPU model and RAM size
- Display `resolution` (e.g., `1920x1080`, `2560x1440`)
- Quality `preset` and `settingsJson`
- `upscaling` (e.g., `none`, `dlss_quality`, `fsr_balanced`) and `frameGeneration` state
- `averageFps`, optional `low1PercentFps`, `sampleCount`, `observedAt`, and `verificationStatus`

## 4. Uncertainty & Method Labels

All FPS and compatibility outputs exposed via API and UI must carry explicit uncertainty metadata:

- **Evaluation Methods**:
  - `direct_benchmark`: Directly backed by matching verified benchmark observation(s) for the configuration/GPU + game + conditions.
  - `interpolation`: Derived from verified benchmarks of closely comparable GPU/TGP/resolution tiers with documented scaling caveats.
  - `model_estimate`: Heuristic/regression estimate when direct observations are absent; always marked as an estimate, never as a measured result.
  - `unavailable`: Insufficient verified data to responsibly provide an FPS range.
- **Confidence Levels**:
  - `high`: Direct verified benchmark(s) matching GPU variant, TGP tier, resolution, and preset with sufficient sample count.
  - `medium`: Partial condition match (e.g., TGP unknown, CPU variance, or interpolated resolution/preset).
  - `low`: Heuristic estimate or single unverified/sparse observation; accompanied by explicit caveats.
  - `none`: Missing critical hardware or game benchmark evidence.
- **Playable Percentage Denominator**:
  - Always reported as `X of Y evaluated games` within the disclosed catalog/filter (`unknownCount` reported separately). Never imply global coverage of all PC games.

## 5. Community Benchmark Moderation

- Community submissions (`CommunityBenchmarkReport`) require structured test conditions (`gameId`, `cpuId`, `gpuId`, `ramGb`, `gpuTgpW`, `resolution`, `preset`, `upscaling`, `averageFps`).
- Submissions enter `pending` moderation status and are excluded from public FPS calculations until verified/approved by a moderator/admin.

## 6. External Provider License Review, Limitations & Refresh Strategy (Step 03)

| Source / Adapter                                                              | Purpose                                                                                              | License & Terms Notes                                                                                                                                                                                          | Operational Limitations & Guardrails                                                                                                                                                                                       | Refresh Strategy                                                                                                                                                                 |
| :---------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Steam Store `appdetails`** (`server/src/integrations/steamStoreAdapter.js`) | Game metadata & official PC minimum/recommended requirements                                         | Public storefront endpoint (`store.steampowered.com/api/appdetails`); no official SLA/ToS guarantees; must not be proxied live to end users. Official requirements are vendor baselines, never FPS benchmarks. | Single `appid` per request; de facto ~200 req / 5 min per IP limit. Enforces `STEAM_RATE_LIMIT_MS >= 1600`, HTTP timeouts, exponential backoff on `429`/`5xx`, Zod payload validation, and `rawPayloadHash` deduplication. | Admin/CLI batch import (`import:steam`) with `--limit` and `--checkpoint`; refresh cached records every 7–30 days or on major title updates.                                     |
| **PCGamingWiki Cargo API** (`server/src/integrations/pcgamingwikiAdapter.js`) | Optional supplementary PC game metadata                                                              | **CC BY-NC-SA 4.0** (Attribution-NonCommercial-ShareAlike). Incompatible with commercial/non-ShareAlike redistribution without separate permission.                                                            | **Disabled by default** (`ENABLE_PCGW_ADAPTER=false`). Requires both `ENABLE_PCGW_ADAPTER=true` and `PCGW_NONCOMMERCIAL_ACK=true`; descriptive `User-Agent` and throttling enforced.                                       | Disabled unless project deployment complies with CC BY-NC-SA 4.0; manual verification preferred for commercial contexts.                                                         |
| **Curated Manual CSV/JSON Templates** (`server/data/templates/`)              | Verified CPUs, GPUs (`laptop`/`desktop`/`integrated`), exact laptop configs, and observed benchmarks | Every row MUST provide explicit `sourceName`, `sourceUrl`, `licenseNotes`, and retrieval/observation date. Public benchmark datasets are only imported after verifying redistribution rights.                  | Strict Zod unit validation (`cores`, `threads >= cores`, `tgpMaxW >= tgpMinW`, `low1PercentFps <= averageFps`). Missing/unknown fields remain `null` and carry `unverified` or `sample` status.                            | Curated via `import:manual` CLI with `--dry-run`, `--limit`, `--resume`, and `ImportAuditLog` tracking; uncertain records corrected/promoted only via admin curation (`curate`). |

### Security & Anti-Abuse Constraints

- **No public proxy or unrestricted scraper**: External fetches run exclusively via bounded server-side CLI/admin workflows (`server/src/scripts/importData.js`), never from public HTTP endpoints.
- **Graceful degradation**: Disabled or unreachable providers return structured `disabled` or `unavailable` statuses rather than crashing the server or synthesizing fallback data.

## 7. Benchmark Quality Audit, Estimation Hierarchy & Validation Policy (Step 09)

- **Zero Seeded Benchmark Fabrication**: Development seed populates `0` `GameBenchmark` records. Live queries against zero-benchmark titles strictly return `method: "unavailable"`.
- **Dataset Quality Audit** (`server/src/domain/benchmarkQuality.js`): Flags impossible FPS values (`<= 0`, `> 1000`, `low1PercentFps > averageFps`), duplicate runs, inconsistent resolution/preset/TGP formatting, statistical outliers, stale builds/observations (>365 days), and unapproved community submissions (`pending`/`rejected`) without deleting raw records.
- **1% Low Restriction**: `low1PercentFps` is reported ONLY when directly measured across matching verified runs (`direct_benchmark`). Interpolation and model estimates omit 1% lows.
- **Held-Out Validation Metrics**: `MAE` and `MAPE` (`runHeldOutValidationReport`) are computed strictly when a held-out labeled test set is supplied, and return `status: "unavailable"` otherwise.
