# UI/UX Audit & Discovery Report
**Project:** Formula 1 Pit Wall Dashboard & Scuderia Ferrari Command Center  
**Branch:** `redesign/premium-ui`  
**Date:** 2026-11-08  
**Auditor:** Principal Product Designer & Senior Front-End Engineer  

---

## 1. Architectural & Discovery Overview

### 1.1 Tech Stack & Build Tooling
- **Framework:** React 19.3.1 (`react`, `react-dom`)
- **Build Tool:** Vite 8.3.6 (with `@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 3.4.17 with PostCSS & Autoprefixer
- **Motion & Graphics:** Framer Motion 12.4.7, Three.js 0.174.0, Canvas Confetti 1.9.4
- **Routing:** Client-side hash routing (`window.location.hash`) integrated in `App.tsx` with fallback to `404` (Gravel Trap). Fully compatible with GitHub Pages subpaths (`base: './'`) and Electron desktop packaging (`electron/main.cjs`).
- **Data Layer & Services:**
  - `f1LiveApiClient.ts`: Real-time official FOM SignalR Core WebSocket integration on port 3001.
  - `jolpicaClient.ts`: Ergast / Jolpica live championship standings, calendar schedules, and race classifications.
  - `openf1LiveClient.ts` & `openf1Service.ts`: OpenF1 car telemetry, location vectors, and radio feeds.
  - `dataProvenance.ts`: Provenance metadata tags, authenticity tracking, and data freshness validation.
  - `telemetryDelayService.ts`: Broadcast latency synchronization buffer.

---

## 2. Route & View Inventory

| Route | View Component | Description & Current State |
| :--- | :--- | :--- |
| `#/` or `#/pitwall` or `#/home` | `PitWallCommandView.tsx` | Master F1 Timing Tower, Multi-Channel Video Stream, Microsectors Matrix, Tyre & Engine Telemetry, Weather Radar, Race Control Logs. |
| `#/live-race` | `LiveRaceView.tsx` | Dedicated live race broadcast workstation, synchronized onboard stream, team radio comms player, session countdown ticker, and audio channels. |
| `#/live-telemetry` | `LiveTelemetryView.tsx` | Real-time SVG telemetry traces (speed, RPM, gear, throttle, brake, DRS), driver selector, playback controls, metric/imperial unit toggles. |
| `#/live-telemetry-ferrari` | `FerrariTelemetryCommandView.tsx` | Dual-car telemetry analysis for Charles Leclerc (#16) and Lewis Hamilton (#44), differential speed/RPM deltas, Maranello radio stream. |
| `#/compare` | `TelemetryCompareView.tsx` | Head-to-head driver telemetry overlay comparison with A/B channel selection and corner-by-corner analysis. |
| `#/standings` | `StandingsView.tsx` | FIA World Championship driver and constructor standings tables with Jolpica historical season archives. |
| `#/calendar` | `CalendarView.tsx` | 24-round 2026 Grand Prix schedule, sprint weekend flags, circuit locations, and local session timestamps. |
| `#/results` | `ResultsView.tsx` | Grand Prix classification tables, finish times, points scored, and fastest lap achievements. |
| `#/teams` | `TeamsView.tsx` | 10 constructor profiles, power unit suppliers, team principals, championship histories, and head-to-head constructor comparison. |
| `#/drivers` | `DriversView.tsx` | 20 driver profiles, permanent race numbers, national flags, career podiums/wins, and driver head-to-head comparator. |
| `#/ferrari-hub` | `FerrariHubView.tsx` | Scuderia Ferrari Maranello interactive showcase: 3D Atelier car viewer (`Ferrari3DViewer`), V12 engine dyno soundboard, steering wheel simulator, wind tunnel laboratory, historic F1 machinery. |
| `#/news` | `NewsView.tsx` | Motorsport paddock news, category filtering (Technical, Breaking, Ferrari, Transfers), full-article reader modal. |
| `#/circuits` | `CircuitsView.tsx` | 24 Grand Prix circuit technical atlas, track geometry vectors, DRS zones, corner counts, and historical track records. |
| `#/admin` | `AdminDashboardView.tsx` | Workstation controls, streaming endpoint configurations (HLS/YouTube/F1TV), telemetry latency simulator, API key manager. |
| `#/404` | `FerrariNotFoundView.tsx` | "Gravel Trap" 404 recovery view with radio comms audio and interactive clutch-dump vehicle recovery. |

### Global Modals & System Overlays
- `MotorsportSplashScreen.tsx`: Diagnostic boot sequence (SECU harness, SignalR daemon, GPS spline, powertrain calibration).
- `GlobalSearchModal.tsx`: Keyboard-driven global search modal (<kbd>Ctrl</kbd>+<kbd>K</kbd>) indexing drivers, teams, circuits, and news.
- `TifosiPassportModal.tsx`: Maranello fan passport generator.
- `LiveRaceView` Stream Configuration modal.
- `NewsView` Full Article Reader modal.

---

## 3. UI/UX Inconsistency & Pattern Analysis

### 3.1 Colors & Design Tokens (Lacking Uniform System)
- **Problem:** Over 25 hardcoded color hex values across components: `#E10600`, `#FF2800`, `#B80000`, `#FED500`, `#080808`, `#111111`, `#140808`, `#150D10`, `#0E1017`, `#0B0D14`, `#1B1B1B`, `#292929`, `#232736`, `#858585`, `#666666`, `#444444`.
- **Contrast Ratios:** Text colors like `#666666` and `#858585` on `#080808` backgrounds fall below WCAG AA contrast for body copy.
- **Red Overuse:** Excessive red accents and red gradient backgrounds dilute the critical signal value of race alerts and live indicators.

### 3.2 Containers & Radii (SaaS Cliché Antipatterns)
- **Problem:** Widespread use of heavy drop-shadows (`shadow-2xl`, `shadow-xl`), rounded containers that fight with 0px resets, and decorative gradient overlays (`ferrari-gradient`, `modena-gradient`, radial glowing spots).
- **Misplaced Novelty Elements:** `ShinyText` (animated color sweep) is applied to nearly every page title across 12 different views, appearing flashy and un-engineered rather than like official FOM timing software.

### 3.3 Data Tables (Fragmented Implementations)
- **Standings & Results Tables:**
  - Inconsistent row heights (ranging from 36px to 62px).
  - Lack sticky table headers when scrolling through 20+ rows.
  - Missing 3px team color identification bars at row start.
  - Position numbers are rendered in ordinary sans-serif rather than bold condensed display type.
  - Inconsistent alignment: numbers and delta intervals are occasionally centered instead of right-aligned tabular numerals.
  - No clear visual differentiation for personal best vs overall session best.

### 3.4 Telemetry & Charts
- Inconsistent line widths, legends that take up excessive vertical space, and missing synchronized crosshair cursors across all traces.
- Tooltips lack fixed-width tabular formatting, causing layout jank during high-frequency scrub operations.

### 3.5 Global App Shell & Navigation
- **Top Bar:** Current Navbar has bulky grouped dropdowns (Ops, Champ, Intel) that hide direct page routes behind multiple hover interactions.
- **Mobile Navigation:** Simple dropdown sheet on mobile rather than an engineered full-screen navigation menu with large condensed typography and swift keyboard/touch dismissal.
- **Page Headers:** Each view defines its own ad-hoc header layout with inconsistent vertical margins, subtitle sizes, and provenance badge placements.

### 3.6 Accessibility (WCAG 2.1 AA Gaps)
- Missing `:focus-visible` styling on custom buttons, segmented controls, and table rows.
- Dynamic SignalR live telemetry updates lack `aria-live="polite"` regions for screen reader announcements.
- Flags represented solely as emoji Unicode strings (`driver.flag`) without accessible text or ISO codes.
- Icon-only buttons (such as mute, audio toggle, and layout switchers) lack explicit `aria-label` attributes.

---

## 4. Remediation Plan
1. **Global Tokens:** Introduce a single unified `:root` CSS custom property tokens file containing the defined `--black`, `--ink`, `--graphite-*`, `--rosso`, and semantic telemetry colors.
2. **Global Shell:** Redesign the top bar to 56px height with clean horizontal text navigation, 2px red animated active indicators, and an engineered full-screen mobile menu. Standardize page header pattern.
3. **Flagship Data Table:** Build a shared high-density `DataTable` component with sticky headers, 3px team bars, display-type positions, right-aligned tabular numbers, and keyboard navigation.
4. **Editorial & Engineering Typography:** Adopt "Barlow Condensed" / "Inter" / "IBM Plex Mono" with strict hierarchical scales. Remove all `ShinyText` gradient washes.
5. **View-by-View Refactoring:** Systematically apply the design tokens and shared components across all 15 routes.

