# Product Specification — Gaming Intelligence Platform

## 1. Product Definition

The **Gaming Intelligence Platform** is a responsive gaming hardware intelligence web application. Visitors can select an exact laptop configuration (or manually enter hardware specs), choose a PC game, select a target resolution and target FPS, and receive:

- A transparent component-level **compatibility assessment** (`CPU`, `GPU`, `VRAM`, `RAM`, `Storage`, `GPU TGP` where known).
- A **benchmark-backed FPS range** when observational evidence exists, or an explicitly labeled estimation/unavailable state with confidence level, method, sample count, and caveats.
- **Game-specific graphics recommendations** backed by benchmark observations or explicit, versioned rules (never recommending unsupported technologies such as DLSS on non-NVIDIA hardware).
- A **laptop gaming overview** computing playable-game percentages strictly against the disclosed catalog denominator (`X of Y evaluated games`).
- Authenticated user capabilities to save **hardware profiles** and submit **community benchmark reports** subject to structured validation and moderation.

## 2. Target Aesthetic & Cultural Identity

- **Visual Direction**: Anime/RPG collectible interface inspired by traditional ink-wash game UI (parchment, ink black, charcoal, antique gold, vermilion, collectible game cards, compact stat panels, serif headings).
- **Tamil Identity**: Meaningful Tamil typography and script (`Noto Sans Tamil` / `Noto Serif Tamil`) for section headings and decorative labels instead of Japanese/Chinese decorative glyphs. Technical identifiers (`CPU`, `GPU`, `FPS`, `VRAM`, `DLSS`, `TGP`) remain in English for clarity.
- **Controlled Signature Effects** (planned for Step 05+):
  - `Moonlit Petals`: Homepage hero only, without obstructing search or accessibility.
  - `ASCII Rain`: Tamil glyphs only in a restrained analysis/loading or feature panel, verified for Tamil combining-mark shaping.
  - `Sakuga VFX`: Select interactive controls only, honoring `prefers-reduced-motion`.

## 3. Core User Workflows

1. **Game Discovery**: Browse, search, and filter the game catalog; inspect verified system requirements, source provenance, and freshness timestamps.
2. **Laptop Identification & Custom Hardware Entry**: Search exact laptop configurations by manufacturer, family, and exact model code (preserving GPU class and TGP), or enter custom CPU/GPU/RAM/TGP/display specs manually without silent guesswork.
3. **Compatibility Evaluation**: Evaluate a hardware configuration against a selected game, resolution, and target FPS with per-component explanations and missing-data warnings.
4. **FPS Intelligence**: Inspect benchmark-backed or modeled FPS range (`min–max` / `avg` / `1% low` when available), evaluation method, confidence tier, sample count, and test conditions.
5. **Graphics Settings Recommendation**: Receive game-specific preset/setting recommendations tied to hardware capabilities and target FPS/visual preference.
6. **Laptop Playability Overview & Comparison**: View `X of Y evaluated games` playable percentages across a disclosed catalog filter, and compare laptop configurations side-by-side.
7. **Saved Profiles & Community Submissions**: Register/sign in (`httpOnly` JWT cookies), save hardware configurations, and submit structured benchmark reports for moderator review before public inclusion.

## 4. Scope & Non-Goals

### In Scope (MVP / 15-Step Release)

- Honest, provenance-tracked database of curated hardware, games, official requirements, and lawful benchmark records.
- Deterministic compatibility rules, transparent FPS evidence/estimation tiers, and versioned per-game graphics rules.
- Full-stack web app (React + Vite frontend, Node + Express API, PostgreSQL + Prisma database, Vitest/Supertest/Playwright test coverage).

### Non-Goals

- **No fabricated coverage or invented FPS**: We do not guarantee universal worldwide laptop coverage or laboratory-grade predictions for untested titles.
- **No unauthorized scraping**: We never bypass terms of service, rate limits, or robots/auth walls, nor redistribute proprietary datasets without license verification.
- **No requirement-to-FPS hallucination**: Official minimum/recommended system requirements are never converted into fabricated FPS figures.
- **No unauthenticated external URL proxying**: Public endpoints must never fetch arbitrary remote URLs on demand.
