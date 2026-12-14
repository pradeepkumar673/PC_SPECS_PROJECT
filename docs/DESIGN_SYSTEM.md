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

## 3. Botanical Illustration System (`client/src/components/botanical/`)

- **Gnarled Branches & Bark**: [BotanicalBranch.jsx](../client/src/components/botanical/BotanicalBranch.jsx) renders multi-layer timber limbs, dark textured bark furrows, and organic background canopy silhouettes (`depth="background" | "midground" | "foreground"`).
- **Pink Cherry-Blossom Clusters**: [CherryBlossomCluster.jsx](../client/src/components/botanical/CherryBlossomCluster.jsx) anchors notched 5-petal sakura blossoms (`#E9A6B7`, `#F4C8D2`), gold stamens, forest calyxes, and folded buds directly to branch twig forks.
- **Irregular Section Transitions**: [BotanicalDivider.jsx](../client/src/components/botanical/BotanicalDivider.jsx) transitions cleanly between Dark Forest and Parchment bands via overhanging silhouette boughs.
- **Falling Pink Petals**: [MoonlitPetals.jsx](../client/src/components/fx/MoonlitPetals.jsx) paints notched drifting cherry-blossom petals over a moonlit woodland gradient (`pointer-events-none`, tab-visibility paused, and static under `prefers-reduced-motion`).

## 4. Unified Component Inventory (`client/src/components/ui/` & `layout/`)

- **Layout**: `Navbar`, `Footer`, `PageShell`
- **Botanical**: `BotanicalBranch`, `BotanicalDivider`, `CherryBlossomCluster`, `CherryBlossomFlower`, `CherryBlossomBud`
- **Buttons & Inputs**: `Button`, `IconButton`, `SakugaButton`, `Input`, `SearchInput`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Toggle`, `SakugaSlider`
- **Cards, Panels & Telemetry**: `GameCard`, `HardwareCard`, `HardwareStat`, `PerformancePanel`, `RPGStatPanel`, `DataTable`, `FantasyChart`, `Badge`, `StatusIndicator`
- **Overlays & Feedback**: `Tabs`, `Pagination`, `Tooltip`, `Dialog`, `ToastProvider`/`useToast`, `Loading`, `Skeleton`, `EmptyState`, `ErrorState`, `ErrorBoundary`
- **Interactive Gallery Route**: `/design-system` ([DesignSystemPage.jsx](../client/src/pages/DesignSystemPage.jsx))
