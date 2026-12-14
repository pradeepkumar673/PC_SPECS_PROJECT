# Design System — Botanical Fantasy Gaming Intelligence Platform

## 1. Visual Aesthetic & Colour Tokens

Combines organic woodland fantasy atmosphere (_The Ancient Magus' Bride_ branch framing & parchment contrast) with structured technical hardware intelligence—without generic neon SaaS dashboards or turning the canvas bright pink:

| Token                  | Hex       | Role                                              |
| :--------------------- | :-------- | :------------------------------------------------ |
| `--color-dark-forest`  | `#14231B` | Primary dark canopy canvas & hero background      |
| `--color-deep-forest`  | `#203B2B` | Elevated forest surfaces & telemetry panels       |
| `--color-forest-green` | `#294C36` | Interactive woodland surface & active selection   |
| `--color-moss-green`   | `#718A5D` | Verified telemetry accents & sage charts          |
| `--color-parchment`    | `#F1E8D2` | Daylight editorial sections & light surfaces      |
| `--color-aged-paper`   | `#E5D7B9` | Ledger dividers & secondary warm surfaces         |
| `--color-warm-ivory`   | `#FAF6EC` | Primary crisp typography on forest & clean cards  |
| `--color-ink-black`    | `#211F1B` | Deep editorial ink typography on parchment/bark   |
| `--color-antique-gold` | `#AA8950` | Hairline frames, primary brass buttons & borders  |
| `--color-vermilion`    | `#A94C36` | Warnings, thermal load & destructive alerts       |
| `--color-blossom-pink` | `#E9A6B7` | Cherry blossom clusters & focus/active highlights |
| `--color-soft-petal`   | `#F4C8D2` | Falling sakura petals & floral highlights         |

_(Legacy `--gip-*` CSS variables remain mapped as aliases so all existing pages stay compatible.)_

## 2. Typography & Tamil Script Integrity

- **Display Headings**: `Cormorant Garamond` (`500`–`700`, normal & italic) paired with `Noto Serif Tamil` (`--font-display`)
- **Technical Body UI**: `Plus Jakarta Sans` paired with `Noto Sans Tamil` (`--font-sans`)
- **Hardware Specs & FPS Numerals**: `JetBrains Mono` with `font-variant-numeric: tabular-nums lining-nums` (`.font-numeric` / `.font-mono-spec`)
- **Tamil Grapheme Shaping**: `segmentTamilGraphemes()` in [tamilCopy.js](../client/src/theme/tamilCopy.js) uses `Intl.Segmenter('ta', { granularity: 'grapheme' })` so vowel signs and pulli marks never detach in `TamilAsciiRain`. Zero decorative Japanese or Chinese characters appear anywhere in UI or VFX.

## 3. Botanical Illustration System (`client/src/components/botanical/` & `client/src/assets/botanical/`)

- **Transparent Vector Assets**: `hero-branch-left.svg`, `hero-branch-right.svg`, and `canopy-cluster.svg` provide gnarled dark textured timber bark, organic woodland silhouettes, and anchored pink cherry-blossom clusters extending cleanly past viewport edges.
- **Hero & Footer Canopy Layers**: [BotanicalHeroBranches.jsx](../client/src/components/botanical/BotanicalHeroBranches.jsx), [BlossomCanopy.jsx](../client/src/components/botanical/BlossomCanopy.jsx), and [BotanicalFooterBranches.jsx](../client/src/components/botanical/BotanicalFooterBranches.jsx) compose multi-depth background silhouettes + foreground sakura boughs (`pointer-events-none`, `overflow-hidden`).
- **Gnarled Branches & Bark**: [BotanicalBranch.jsx](../client/src/components/botanical/BotanicalBranch.jsx) renders multi-layer timber limbs, dark textured bark furrows, and organic background canopy silhouettes (`depth="background" | "midground" | "foreground"`).
- **Pink Cherry-Blossom Clusters**: [CherryBlossomCluster.jsx](../client/src/components/botanical/CherryBlossomCluster.jsx) anchors notched 5-petal sakura blossoms (`#E9A6B7`, `#F4C8D2`), gold stamens, forest calyxes, and folded buds directly to branch twig forks.
- **Irregular Section Transitions**: [BotanicalSectionDivider.jsx](../client/src/components/botanical/BotanicalSectionDivider.jsx) (with legacy alias [BotanicalDivider.jsx](../client/src/components/botanical/BotanicalDivider.jsx)) transitions cleanly between Dark Forest and Parchment bands via overhanging silhouette boughs, pink blossom clusters, and optional subtle falling petals.
- **Falling Pink Petals & Moonlit Petals**: [FallingPetals.jsx](../client/src/components/fx/FallingPetals.jsx) and [MoonlitPetals.jsx](../client/src/components/fx/MoonlitPetals.jsx) paint notched drifting cherry-blossom petals over a moonlit woodland gradient (`pointer-events-none`, tab-visibility paused, and static under `prefers-reduced-motion`).

## 4. Unified Component Inventory (`client/src/components/ui/` & `layout/`)

- **Layout & Editorial Navigation**: `Navbar` (transparent hero overlay + scrolled forest frosted bar, 6 top-level routes, inline header search, profile/sign-in action, keyboard-accessible mobile drawer), `Footer`, `PageShell`
- **Botanical**: `BotanicalHeroBranches`, `BlossomCanopy`, `BotanicalFooterBranches`, `BotanicalSectionDivider`, `BotanicalDivider`, `BotanicalBranch`, `CherryBlossomCluster`, `CherryBlossomFlower`, `CherryBlossomBud`, `FallingPetals`
- **Buttons & Inputs**: `Button` (Primary, Secondary, Outline, Text, Destructive, Loading, Disabled), `IconButton`, `SakugaButton`, `Input`, `PasswordInput`, `NumberInput`, `SearchInput`, `Textarea`, `Select`, `MultiSelect`, `DropdownMenu`, `Checkbox`, `RadioGroup`, `Toggle`, `RangeSlider`, `SakugaSlider`
- **Navigation & Overlays**: `Breadcrumbs`, `Tabs`, `Pagination`, `Alert`, `Tooltip`, `Dialog`, `ToastProvider`/`useToast`, `Loading`, `Skeleton`, `EmptyState`, `ErrorState`, `ErrorBoundary`
- **Cards, Panels & Telemetry**: `GameCard`, `HardwareCard`, `HardwareStat`, `HardwareSpecRow`, `PerformancePanel`, `RPGStatPanel`, `DataTable`, `FantasyChart`, `ProgressBar`, `CompatibilityBadge`, `FpsDisplay`, `Badge`, `StatusIndicator`
- **Interactive Gallery Route**: `/design-system` ([DesignSystemPage.jsx](../client/src/pages/DesignSystemPage.jsx))
