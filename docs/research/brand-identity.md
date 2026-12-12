# Visual Identity Research & Design System — Beit El Saad (بيت السعد)

**Status:** Derived from SceneHome editorial descriptions, Egyptian glasscraft materiality, and contemporary Cairo/Mediterranean atelier aesthetics. Exact proprietary hex codes from private brand books are not publicly published; tokens below are structured as configurable CSS design tokens faithfully expressing light, blown glass, travertine, and aged brass.

---

## 1. Visual Language & Materiality
- **Core Theme:** *"Light, Colour & Glass"* — warm sunlit limestone and travertine canvases contrasted with deep Nile obsidian ink, patinated Egyptian brass, molten amber glass, and coastal seafoam glass reflections.
- **Tone of Voice:** Warm, poetic yet grounded, proud of Egyptian artisanal hands, contemporary without cold minimalism, hospitable and architectural.
- **Photography & Art Direction:** Natural daylight and golden-hour studio lighting; textured limewash walls; raw stone pedestals; visible organic glass bubbles and hand-spun brass textures; generous negative space.

## 2. Color Tokens (60-30-10 Architecture)

| Role | Token | HEX | RGB | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas (60%)** | `--bg-canvas` | `#FAF7F2` | `250, 247, 242` | Warm limestone / raw paper background |
| **Surface (30%)** | `--bg-surface` | `#F2ECE1` | `242, 236, 225` | Travertine cards, panels, subtle elevation |
| **Surface Elevated** | `--bg-elevated` | `#FFFFFF` | `255, 255, 255` | Active drawers, product frames, forms |
| **Ink Primary** | `--ink-primary` | `#1C1917` | `28, 25, 23` | Warm obsidian charcoal headlines & primary text |
| **Ink Muted** | `--ink-muted` | `#57534E` | `87, 83, 78` | Technical specs, metadata, secondary copy |
| **Hairline Border** | `--border-hairline` | `#E4DDD0` | `228, 221, 208` | 1px architectural dividers |
| **Primary Accent (10%)** | `--accent-amber` | `#9A5B25` | `154, 91, 37` | Burnished amber / patinated brass CTAs & active states |
| **Secondary Glass Accent** | `--accent-nile` | `#2D5D5C` | `45, 93, 92` | Nile turquoise / sea-glass hover & hospitality accents |
| **Semantic Success** | `--status-ok` | `#15803D` | `21, 128, 61` | Confirmed order / active availability |
| **Semantic Warning** | `--status-warn` | `#B45309` | `180, 83, 9` | Made-to-order lead time / pending quote |

## 3. Typography Pairing (English LTR + Arabic RTL)
- **English Display:** `Cormorant Garamond` (high-contrast editorial luxury serif for hero headlines & collection titles).
- **English Body / UI:** `Plus Jakarta Sans` (clean, warm geometric sans for product details, forms, and admin grids).
- **Arabic Display & Body:** `Cairo` & `Amiri` (paired classical-modern Arabic typography for authentic bilingual RTL rhythm).
- **Tabular Data / Pricing / SKUs:** `IBM Plex Mono` (`font-variant-numeric: tabular-nums`) for prices in EGP/USD/EUR, dimensions, and order codes.

## 4. Layout & Accessibility Rules
- Zero static pill badge clutter; metadata uses clean typographic separators (`·`, `/`).
- Full RTL (`dir="rtl"`) and LTR (`dir="ltr"`) mirroring across navigation, product galleries, checkout, and admin console.
- All interactive elements meet WCAG 2.2 AA contrast and minimum `40px` touch target height.
