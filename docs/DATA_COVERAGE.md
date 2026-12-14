# Database Data Coverage & Provenance Audit

All table counts below are derived directly from PostgreSQL queries (`PrismaClient`) rather than estimates.

## 1. Baseline Seeded Catalog Counts (Clean Initial Setup)

Verified directly from database state seeded via `npm run db:seed`:

| Entity / Table                                    | Seeded Count | Verification Breakdown & Notes                                                                            |
| :------------------------------------------------ | :----------: | :-------------------------------------------------------------------------------------------------------- |
| **Games** (`Game`)                                |     `1`      | `Sample Action RPG (Dev Fixture)` (`slug: sample-action-rpg-dev-fixture`, `verificationStatus: sample`)   |
| **Game Requirements** (`GameRequirement`)         |     `2`      | `1` minimum baseline + `1` recommended baseline (dev fixture provenance)                                  |
| **Manufacturers** (`Manufacturer`)                |     `2`      | Sample OEM entries backing laptop families                                                                |
| **Laptop Families** (`LaptopFamily`)              |     `2`      | Distinct chassis lines supporting multi-SKU disambiguation tests                                          |
| **Laptop Configurations** (`LaptopConfiguration`) |     `3`      | `SAMPLE-82Y90001US` (140W TGP), `SAMPLE-82Y90002US` (115W TGP), `SAMPLE-GA402XV-G14` (TGP unknown)        |
| **CPUs** (`CPU`)                                  |     `2`      | Sample x86_64 mobile processors                                                                           |
| **GPUs** (`GPU`)                                  |     `3`      | Strictly isolated classes: `1` `laptop`, `1` `integrated`, `1` `desktop`                                  |
| **Public Benchmarks** (`GameBenchmark`)           |     `0`      | Intentionally zero seeded runs; verifies honest `unavailable` FPS reporting without synthetic fabrication |
| **Settings Profiles** (`GameSettingProfile`)      |     `6`      | Game-specific curated setting definitions & performance weights                                           |
| **Settings Rules** (`SettingRecommendationRule`)  |     `4`      | Hardware-aware capability and target-FPS tuning rules                                                     |
| **Source Records** (`SourceRecord`)               |     `5`      | Baseline provenance hashes linking sample entities to `DEVELOPMENT_SAMPLE_FIXTURES`                       |

> **Local Development Database Note**: Querying the shared local development database after Playwright E2E test runs also showed accumulated E2E test rows (`56` `pending` `CommunityBenchmarkReport` entries, `25` `UserHardwareProfile` entries, `286` `CompatibilityEvaluation` records, `121` `ImportAuditLog` entries, and `COMMUNITY_SUBMISSIONS` source record metadata). `GameBenchmark` public rows remained `0` because unapproved/pending submissions are strictly isolated from public evaluation outputs.

---

## 2. Registered Data Sources, Licensing & Refresh Status

| Source Identifier             | Intended Use & License / Redistribution Notes                                                                                                                                                                                             | Last Seeded / Observed Refresh               |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| `DEVELOPMENT_SAMPLE_FIXTURES` | Local schema, compatibility, UI, and E2E verification fixtures only. Marked `sample`; never represented as empirical measurements.                                                                                                        | `2026-12-14T00:00:00.000Z`                   |
| `STEAM_STORE_APPDETAILS`      | Lawful unauthenticated Steam Storefront metadata & official publisher minimum/recommended PC requirements via [steamStoreAdapter.js](../server/src/integrations/steamStoreAdapter.js) (rate-limited at `1600ms`). Does **not** infer FPS. | On-demand via `import:steam` CLI             |
| Curated CSV/JSON Templates    | Admin-verified hardware, game, and benchmark records ingested via [importData.js](../server/src/scripts/importData.js) (`import:manual`). Templates reside in [server/data/templates/](../server/data/templates/README.md).               | On-demand via `import:manual`                |
| `COMMUNITY_SUBMISSIONS`       | User-contributed structured benchmark runs (`POST /api/benchmarks/reports`), isolated in `pending` until moderator/admin audit approval into individual `GameBenchmark` samples.                                                          | `2026-12-14T11:24:14.517Z` (dev audit check) |

---

## 3. Known Coverage Gaps & Honest Scope Boundaries

- **Development Fixture Baseline**: Out of the box, the repository ships only sample verification data—not a scraped/redistributed commercial game or laptop benchmark database.
- **No Universal Catalog Guarantee**: Unsupported laptop SKUs cleanly fall back to the Manual Spec Builder (`unverified`), and games without `GameBenchmark` rows honestly return `unavailable` (`Zero benchmark observations are recorded for this game.`).
- **Expanding Production Coverage Safely**:
  1. Import publisher metadata & official requirements via `npm --workspace=server run import:steam -- --appids=<APPIDS> --dry-run` (then without `--dry-run`).
  2. Prepare license-compliant CSV/JSON hardware and measured benchmark datasets using `server/data/templates/` and ingest via `npm --workspace=server run import:manual -- --kind=<games|cpus|gpus|laptops|benchmarks> --file=<PATH>`.
  3. Approve real user benchmark submissions individually through `/contribute` Moderator Queue or verify uncertain specs via `npm --workspace=server run curate`.
