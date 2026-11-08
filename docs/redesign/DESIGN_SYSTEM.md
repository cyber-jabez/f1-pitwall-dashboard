# Formula 1 Pit Wall Design System Specification
**Product:** Scuderia Ferrari & Formula 1 Official Pit Wall Command Center  
**Version:** 2.0 (Engineering Redesign)  
**Date:** 2026-11-08  

---

## 1. Design Philosophy

This design system delivers the rigor, speed, and precision of official Formula 1 timing software combined with the understated elegance of Ferrari motorsport heritage and Bloomberg-level information density.

- **Purpose-Driven Elements:** If an element does not carry critical telemetry/timing information or provide direct navigation, it is eliminated.
- **Structural Integrity:** Visual hierarchy is created through strict grid alignment, hairline rules (1px), typographic scale contrast, and tabular alignment—not rounded containers or floating cards.
- **Prohibited Clichés:**
  - ❌ No generic SaaS cards with rounded corners
  - ❌ No drop-shadows or elevation washes
  - ❌ No gradient sweeps, glassmorphism, or neon glow halos
  - ❌ No emoji flags or decorative blobs
  - ❌ No pill buttons or decorative bubbles

---

## 2. Design Tokens

Implemented globally as CSS custom properties in `src/styles/tokens.css`:

### 2.1 Color Palette
```css
:root {
  /* Surface & Base */
  --black: #000000;
  --ink: #0A0A0B;          /* Primary page background */
  --graphite-900: #111113;  /* Deepest panels */
  --graphite-800: #17171A;  /* Elevated data panels & row hover */
  --graphite-700: #212125;  /* Secondary control backgrounds */
  --graphite-600: #2C2C31;  /* Subtle dividers */
  --graphite-400: #5A5A62;  /* Muted metadata */
  --graphite-300: #8A8A93;  /* Secondary labels & descriptors */
  --graphite-200: #B4B4BC;  /* Standard readable body copy (WCAG AA) */
  --white: #FFFFFF;         /* Primary data values & active headers */
  --paper: #F4F4F2;         /* Special editorial text sections */

  /* Racing Accent (Controlled Red - Maximum 5% of Viewport) */
  --rosso: #DC0000;         /* Primary Ferrari red (active state, leader, primary action) */
  --rosso-bright: #FF2A1F;  /* Hover / interactive active focus */
  --rosso-deep: #8F0000;    /* Pressed / borders on red fills */

  /* Semantic Telemetry & Timing Data (Used exclusively for data meaning) */
  --purple: #B14AED;        /* Overall session best / fastest lap */
  --green: #2EDB7A;         /* Personal best / improvement / green flag */
  --yellow: #F5C400;        /* Caution / medium compound / warning */
  --blue: #3D8BFF;          /* Info / wet compound / system message */

  /* Team Accent Rules */
  /* Team colors appear exclusively as 3px identification bars or thin chart traces, never large fills */
}
```

### 2.2 Geometry & Borders
```css
:root {
  --radius-0: 0px;  /* Default for cards, panels, tables, charts, dialogs */
  --radius-1: 2px;  /* Micro-radii permitted only for inputs, buttons, and status tags */

  /* Borders: Hairline definition */
  --border-subtle: 1px solid rgba(255, 255, 255, 0.08);
  --border-emphasis: 1px solid rgba(255, 255, 255, 0.16);
  --border-active: 2px solid var(--rosso);

  /* Shadows: Strictly none, except single overlay shadow for system modals */
  --shadow-overlay: 0 24px 48px rgba(0, 0, 0, 0.6);
}
```

### 2.3 Spacing & Grid System
- **Base Grid:** 4px scale (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`).
- **Layout Grid:** 12-column grid, 24px gutters at desktop, max content width 1440px, strict left alignment.
- **Top Bar:** Fixed 56px height, 1px bottom rule (`rgba(255,255,255,0.08)`).

### 2.4 Typography Hierarchy
- **Display & Headings:** `Barlow Condensed` (600, 700), uppercase only for short headings (< 4 words), tight tracking (`-0.01em`), line-height 0.95 to 1.05.
- **Body & Controls:** `Inter` (400, 500, 600), 14px base, line-height 1.5.
- **Data & Telemetry:** `IBM Plex Mono` / `JetBrains Mono` with `font-variant-numeric: tabular-nums` for all delta times, lap times, speeds, and gear indicators.

```css
/* Type Scale Tokens */
--type-display-xl: 96px / 88px;  /* Massive hero stats */
--type-display-lg: 64px / 60px;  /* Page hero headers */
--type-display-md: 40px / 40px;  /* Section hero titles */
--type-h1: 32px / 36px;          /* Primary view titles */
--type-h2: 24px / 28px;          /* Sub-section headers */
--type-h3: 18px / 22px;          /* Widget / card titles */
--type-body: 14px / 21px;        /* Standard UI text */
--type-small: 12px / 16px;       /* Table subtext & metadata */
--type-micro: 11px / 14px;       /* Axis ticks & channel labels */
```

---

## 3. Global App Shell

### 3.1 Top Bar Navigation (56px)
- **Wordmark & Shield:** Scuderia Ferrari SF emblem with crisp hairline separator.
- **Primary Navigation:** Plain text links with animated 2px red slide underline on the active route. Direct links to all key workstations.
- **Right Command Hub:**
  - Keyboard search trigger (<kbd>Ctrl</kbd>+<kbd>K</kbd>)
  - Live Connection Status Indicator: 8px red square with subtle 2s opacity pulse when SignalR stream is connected.
  - Audio Mute / Radio Comms toggle.
- **Mobile Menu:** Full-screen pure black overlay, large condensed typography links (`display-md`), keyboard accessible (<kbd>Esc</kbd> closes), focus trapped.

### 3.2 Standard Page Header Pattern
Applied uniformly across all views:
1. Left-aligned uppercase title in `Barlow Condensed` (32px or 40px).
2. One-line descriptor in `--graphite-300` (14px).
3. Right-aligned contextual data block (season, round, session format, provenance tag) in tabular numerals.
4. Continuous 1px hairline rule beneath header.

### 3.3 Minimal Engineered Footer
Hairline top rule (`--border-subtle`), 12-column grid, official copyright and FIA telemetry provenance notices.

---

## 4. Shared Flagship Component Library

1. **Button:**
   - Primary: Solid `--rosso`, white text, 2px radius, 40px height, bold condensed type.
   - Secondary: 1px hairline border, transparent background, text brightens on hover.
   - Tertiary: Plain text with subtle underline on hover.
   - Focus: 2px white outline with 2px offset.
2. **Flagship Data Table (`DataTable`):**
   - Sticky header with 1px border.
   - 3px team identification color bar at row start.
   - Position column rendered in bold display typography (`Barlow Condensed`).
   - Left-aligned driver/team names; right-aligned tabular numerals for timing, gaps, and points.
   - Row hover: Subtle `--graphite-800` fill + 2px red left indicator marker.
   - Standard 40px row density with 32px compact mode support.
3. **Stat Blocks:**
   - Large hero number in condensed display type, small uppercase descriptor beneath. Separated by vertical 1px hairline dividers without container boxes.
4. **Telemetry & Chart Standards:**
   - Transparent backgrounds, hairline horizontal gridlines at 6% white opacity.
   - 1.5px data traces with square line caps.
   - Direct crosshair hover with fixed-width tabular readout bar.
   - Team-colored series; inactive series dimmed to 35% opacity.
5. **Standardized States:**
   - Skeleton Loaders: Flat rectangular bars with slow horizontal sweep (no round circles).
   - Empty States: Direct, informative sentence with action button to resolve.
   - Error States: Plain description of what failed and why, with a one-click Retry button.

