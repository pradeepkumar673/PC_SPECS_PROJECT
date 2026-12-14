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
