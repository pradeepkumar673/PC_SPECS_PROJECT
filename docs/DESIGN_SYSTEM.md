# Design System — Gaming Intelligence Platform (Step 05)

## 1. Visual Aesthetic & Palette

Inspired by traditional ink-wash RPG interfaces with aged parchment contrast and zero generic neon SaaS styling:

| Token               | Hex       | Role                                               |
| :------------------ | :-------- | :------------------------------------------------- |
| `--gip-ink-black`   | `#12100e` | Primary page canvas                                |
| `--gip-charcoal`    | `#1b1814` | Elevated panels and card surfaces                  |
| `--gip-parchment`   | `#f2e8d2` | High-contrast paper cards & badges                 |
| `--gip-gold`        | `#c8a25a` | Collectible panel borders & Tamil section headers  |
| `--gip-gold-bright` | `#e0bc72` | Keyboard `:focus-visible` ring & active highlights |
| `--gip-vermilion`   | `#b83a2d` | Primary interactive accents & error alerts         |
| `--gip-stone`       | `#8f8574` | Secondary captions & unknown/unverified badges     |
| `--gip-jade`        | `#4f8f69` | Verified / healthy status indicators               |

## 2. Typography & Tamil Script Rules

- **Display headings**: `Cinzel` + `Noto Serif Tamil`
- **Body UI**: `Plus Jakarta Sans` + `Noto Sans Tamil`
- **Hardware specs / FPS / model codes**: `JetBrains Mono`
- **Tamil copy & shaping**:
  - Uses meaningful Tamil labels (`முகப்பு`, `விளையாட்டுகள்`, `வன்பொருள்`, `செயல்திறன்`, `பகுப்பாய்வு`, `தரவு ஆதாரம்`), keeping technical acronyms (`CPU`, `GPU`, `FPS`, `VRAM`, `TGP`, `DLSS`) in English.
  - Zero Japanese or Chinese decorative glyphs anywhere in UI or canvas effects.
  - `segmentTamilGraphemes()` in [client/src/theme/tamilCopy.js](../client/src/theme/tamilCopy.js) uses `Intl.Segmenter('ta', { granularity: 'grapheme' })` so Tamil combining marks (`ி`, `ீ`, `ு`, `ூ`, `ெ`, `ே`, `ை`, `ொ`, `ோ`, `்`) remain intact in `TamilAsciiRain`.

## 3. Signature Effects & Third-Party Integration Notes

- **Moonlit Petals (`client/src/components/fx/MoonlitPetals.jsx`)**:
  - Custom MIT-licensed canvas backdrop reserved exclusively for the homepage hero (`pointer-events-none`, `aria-hidden="true"`, `z-0` behind interactive search controls).
  - _OriginKit note_: `originkit@0.2.30` CLI (`--dry-run` + `add`) encountered OriginKit's 3-fetch/day free account limit before downloading files; with user confirmation, equivalent MIT-licensed canvas components (`MoonlitPetals` and `TamilAsciiRain`) were implemented directly without external quota dependencies.
- **Tamil ASCII Rain (`client/src/components/fx/TamilAsciiRain.jsx`)**:
  - Restrained strictly to `Loading` / analysis panels; renders Tamil grapheme clusters cleanly and disables animation under `prefers-reduced-motion`.
- **Sakuga VFX (`client/src/vendor/sakuga-vfx/` + React adapters in `client/src/components/ui/`)**:
  - Sourced from `finktheartist/sakuga-vfx` (MIT License) for `<sakuga-button>`, `<sakuga-slider>`, `<sakuga-dialog>`, and `<sakuga-toast>`.
  - Customized to strip all embedded katakana SVG paths (`WORDS = {}`), replace the purple/pink default palette with our ink-wash RPG palette (`#f4ecd8`, `#171411`, `#c8a25a`, `#b83a2d`), add slotted dialog body support, and guard `matchMedia` / `attachInternals` / `getContext('2d')` for headless test runners.

## 4. Reusable Component Inventory

- **Layout**: `Navbar`, `Footer`, `PageShell`
- **Domain / RPG**: `RPGStatPanel`, `GameCard`, `HardwareStat`, `Badge`
- **Interactive & Feedback**: `SakugaButton`, `SakugaSlider`, `Dialog`, `ToastProvider`/`useToast`, `Toggle`, `Tabs`, `Select`, `EmptyState`, `ErrorState`, `Skeleton`, `Loading`
- **Interactive Gallery Route**: `/design-system`
