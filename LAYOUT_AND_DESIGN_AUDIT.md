# FluxLab — Layout & Visual Design Audit Report
**Evaluated against:** `unslop`, `design-taste-frontend` (tasteskill 2.5), and `frontend-design` standards  
**Date:** November 2026  
**Audited Target:** `fluxlab` (Interactive Analog Circuit Simulator & Mathematical Derivation Engine)

---

## 1. Executive Summary & Design Direction

FluxLab is an interactive circuit simulation instrument built with React, Vite, TypeScript, Tailwind CSS, KaTeX, and Plotly.js. Unlike generic SaaS applications, FluxLab is an **engineering software tool** (site-kind: `software / tech`). Its natural world is the **calibrated laboratory workbench**: cathode oscilloscopes, breadboard test points, precision decade boxes, and analytical chalkboard derivations.

The application has a strong technical foundation: real physical transistor models, live symbolic math substitutions, interactive schematics, and interactive waveforms. However, the visual presentation suffers from classic **vibecoded / AI-generated design tells**, **inconsistent viewport ergonomics**, **dense micro-typography**, and **layout collisions on mobile devices**.

### Design Direction Charter (Unslop & Taste Skill)
* **Product:** Interactive electronic circuit laboratory and mathematical derivation workbench for electrical engineers and students.
* **Character:** `calibrated, disciplined, instrument-grade` *(forbidden: modern, sleek, minimal, clean)*.
* **World:** Precision analog test bench, oscilloscope screens, etched PCB copper, phosphor signal traces, and scientific typesetting.
* **Moments:**
  1. *The Live Instrument Scope:* Dynamic time-domain and frequency-domain waveforms directly reflecting component slider adjustments.
  2. *The Live Equation Proof:* Analytical LaTeX derivations where numerical values visually substitute and resolve to operating points.
* **Signature Detail:** High-contrast phosphor signal trace with calibrated graticule divisions and tabular monospace readouts.

---

## 2. Severity Classification of Identified Issues

| Severity | Category | Summary of Issue | Location |
| :--- | :--- | :--- | :--- |
| **P0 — Critical** | Layout Collision | Optional parameter switch toggle physically overlaps the numeric input box on mobile | `ControlPanel.tsx`, `ParameterInput.tsx` |
| **P0 — Critical** | Mobile Truncation | Channel tab bar overflows horizontally and truncates tab labels (`eters` instead of `Parameters`) | `CircuitLab.tsx` (`TabMenuBar`) |
| **P1 — High** | Viewport Lock | Hero fixed height (`lg:h-[calc(100svh-3rem)]`) clips content on sub-900px laptop displays | `Home.tsx` (Hero Section) |
| **P1 — High** | Layout Squeeze | 3-pane Workbench mode crushes the CenterPane below legible width on 1024px–1280px displays | `CircuitLab.tsx` (`CenterPane`) |
| **P1 — High** | Gesture Hijacking | Plotly charts capture vertical mouse-wheel scroll in multi-chart views | `PlotPane.tsx` |
| **P2 — Medium** | AI Slop Tell | Pervasive SaaS card clutter: every single slider, metric, and guide block is wrapped in an identical card | `ControlPanel.tsx`, `ResultsSummary.tsx`, `ConfigExplanation.tsx` |
| **P2 — Medium** | AI Slop Tell | Micro-typography (`text-[9px]`, `text-[10px]`, `text-[11px]`) causing poor legibility and accessibility failures | Ubiquitous across all views |
| **P2 — Medium** | AI Slop Tell | Glowing status dot (`shadow-[0_0_6px_rgba(16,185,129,0.8)]`) and neon indicators | `CircuitLab.tsx` line 221 |
| **P2 — Medium** | Typography Tell | Negative tracking (`tracking-tight`) incorrectly applied to small text labels | `Home.tsx`, `CircuitLab.tsx`, `MetricCard.tsx` |
| **P2 — Medium** | Copy Tell | Padded numbers (`01`, `02`), spaced em dashes (`—`), middle dots (`·`), and emotional 404 copy | `DerivationPane.tsx`, `Home.tsx`, `NotFound.tsx` |
| **P3 — Low** | Motion Craft | Non-performant `transition-all` on SVG elements and cards; missing `prefers-reduced-motion` | `Home.tsx`, `CircuitLab.tsx`, `ui/accordion.tsx` |
| **P3 — Low** | Color Drift | Fragmented color tokens and hardcoded hex values in SVGs, canvas, and KaTeX | `Nodes.tsx`, `PlotPane.tsx`, `DerivationPane.tsx` |

---

## 3. Detailed Audit by Skill & Domain

### 3.1. Unslop & AI Tells Audit

#### Issue U-1: The "SaaS Card Kit" Repetition
* **Rule Reference:** `unslop` § 7 (Details) & `frontend-design` § Process:
  > *"The SaaS-card kit: content chopped into identical rounded cards, one border-radius on everything regardless of hierarchy, the same soft shadow under each."*
* **Current State:**
  * In `ControlPanel.tsx`: Every single component parameter (`V_CC`, `R1`, `R2`, `RC`, `RE`, `RL`, `\beta`) is encapsulated in an `<AppCard className="p-3 ... rounded-lg border-border/60 bg-card/60">`. A circuit with 8 parameters produces 8 identical floating boxes stacked vertically.
  * In `ResultsSummary.tsx`: Every single electrical metric (`Vth`, `Rth`, `Ib`, `Ic`, `Vce`, `gm`, `Av`, etc.) is wrapped in an individual `<MetricCard>`.
  * In `ConfigExplanation.tsx`: Every single paragraph is placed inside an individual card.
* **Why it fails:** It fragments the visual field into repetitive boxes rather than presenting a unified, legible control surface or scientific table.
* **Recommended Fix:**
  * Group parameters into a single continuous panel with clean divider lines (`border-b border-border/30`) or a clean calibrated list with fixed column alignments.
  * Present results in a calibrated two-column or tabular telemetry readout with tabular figures instead of a grid of 12 tiny boxes.

#### Issue U-2: Micro-Typography and Illegible Scale
* **Rule Reference:** `unslop/references/tokens.md` (Type scale: Minimum 12px for meta/small labels, 14px for body, 13-14px for secondary):
  > *"Small labels, meta, counts: 12px / 16px line-height. Secondary text: 13-14px. Small text never gets negative letter spacing."*
* **Current State:**
  * Frequent use of arbitrary micro-sizes:
    * `text-[9px]` in `CircuitLab.tsx` (`kbd` shortcut badges) and `Home.tsx` (oscilloscope legend).
    * `text-[10px]` in `Home.tsx` (telemetry labels), `CircuitLab.tsx` (channel badges, probe tags), `PlotPane.tsx` (axis labels).
    * `text-[11px]` in `Home.tsx`, `ControlPanel.tsx`, `DerivationPane.tsx`, `MetricCard.tsx`, `Nodes.tsx`.
* **Why it fails:**
  * Fails WCAG AA minimum font sizing and contrast on dark backgrounds.
  * Mimics pseudo-aerospace telemetry without actual hierarchy or readability.
  * Negative tracking (`tracking-tight`) is paired with `text-xs` and `text-[11px]`, compressing letterforms and severely harming legibility.
* **Recommended Fix:**
  * Adopt a strict 4-step type scale:
    * Micro meta / units / keycaps: `11px` (or `12px`), regular weight, `0` or `+0.01em` tracking.
    * Secondary labels & captions: `12px` / `16px`.
    * Body text & input values: `13px` / `18px` or `14px` / `20px`.
    * Section headers: `14px` / `20px` (medium 500).
    * Page titles: `20px` to `24px`.

#### Issue U-3: Glowing Indicators and Artificial Depth
* **Rule Reference:** `unslop/references/signs.md`:
  > *"Colored glows, like `shadow-[0_0_20px_rgba(...)]`, `drop-shadow` on emoji or glowing pills → remove, depth from surface steps and hairlines."*
* **Current State:**
  * In `CircuitLab.tsx` line 221:
    ```tsx
    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)] mr-0.5 shrink-0" />
    ```
* **Why it fails:** Neon glowing circles read immediately as AI slop decoration rather than physical instrument status.
* **Recommended Fix:** Remove the outer box-shadow glow. Use a solid 6px status pip with high contrast against the neutral background.

#### Issue U-4: Copy Tells, Padded Numbers & Emotional 404 Screen
* **Rule References:**
  * `frontend-design` § Writing: *"Treat failure and emptiness as moments for direction, not mood. Errors don't apologize... Meta strings joined with middle dots ('A · B · C') or spaced em dashes."*
  * `unslop/references/signs.md`: *"Headlines, subheads, labels, buttons and captions end without a period. No greeting headline. Numbers in one format with tabular figures."*
* **Current State:**
  * In `Home.tsx` line 198: `Voltage-divider bias · 12V supply · 1 kHz test input` (middle dots tell).
  * In `DerivationPane.tsx` line 90: `{String(i + 1).padStart(2, '0')}` (`01`, `02`, `03` step badges).
  * In `NotFound.tsx` line 15: `"Oops! Page not found"` with a centered raw `<a href="/">` link on an inconsistent `bg-muted` background.
* **Recommended Fix:**
  * Change 404 page to a calm, direct statement: `"404 / Circuit topology not found"`, with an action button navigating back to the circuit library.
  * Use plain step numbers (`Step 1`, `Step 2`) or remove decorative number tags.
  * Replace middle dots with structured label/value meta pairs.

---

### 3.2. Layout, Responsive & Viewport Ergonomics Audit

#### Issue L-1: Mobile Parameter Input & Toggle Collision (P0)
* **Location:** `ControlPanel.tsx` & `ParameterInput.tsx` (viewed at 375px/390px mobile viewports).
* **Observed Defect:**
  * In `mobile_layout_parameters.png`, when an optional component (`R_L`) has both a bypass switch (`Switch`) and a value input (`Input`), the switch is rendered inside or adjacent to the component container.
  * On mobile viewports under 400px width, the Switch control (`w-9`) and label wrap or absolute-position across the right edge, physically obscuring the numeric input value `10`!
* **Root Cause:**
  * The parent flex container lacks wrapping constraints and minimum width reserves for the value input group (`w-20` input + `w-7` unit label).
* **Recommended Fix:**
  * Move optional component enable/bypass switches into a dedicated sub-row or header line above the slider, giving the slider and numeric input full horizontal breathing room.

#### Issue L-2: Channel Tab Bar Truncation on Mobile (P0)
* **Location:** `CircuitLab.tsx` (`TabMenuBar`).
* **Observed Defect:**
  * In `mobile_layout_graphs.png`, the channel tab rail is horizontally scrollable with `overflow-x-auto hide-scrollbar`. On mobile, it mounts 6 tabs (`Parameters`, `Schematic`, `Equations`, `Waveforms`, `Results`, `Guide`).
  * Because each tab has an icon, a label, and a badge pill, the total width exceeds 480px. On a 375px screen, the tab rail starts with `Parameters` partially scrolled off-screen, displaying `eters` to the user.
* **Root Cause:**
  * Badges (`${template.components.length} parts`, `Theory`, etc.) are rendered unconditionally inside mobile tabs, bloating button width.
  * No `scroll-snap` or automatic scroll-into-view behavior is attached to the active tab.
* **Recommended Fix:**
  * On mobile (`isMobile === true`): Hide secondary badges and shortcut indicators; display only icon + compact label (`Params`, `Scope`, `Math`, `Plots`, `Specs`, `Guide`).
  * Implement an intuitive bottom navigation bar or compact segmented control for mobile viewports.

#### Issue L-3: Rigid Viewport Calculation in Hero Section (P1)
* **Location:** `Home.tsx` line 135:
  ```tsx
  <section className="min-h-[calc(100svh-3rem)] lg:h-[calc(100svh-3rem)] border-b border-border/50 px-6 sm:px-10 flex flex-col justify-center py-10 lg:py-16">
  ```
* **Observed Defect:**
  * On desktop screens with smaller vertical heights (e.g. 1366x768 or 1440x900 with browser toolbars), the right column instrument workbench contains:
    * Header (h2 + status)
    * Schematic SVG (h-32) + Waveform SVG (h-32) side-by-side
    * Slider row
    * Telemetry row (3 columns)
  * The total content height inside the right instrument container exceeds 480px. With `py-16` padding and page headers, the container overflows the fixed `lg:h-[calc(100svh-3rem)]` box, causing elements to collide with the bottom section border or peek into the next section.
* **Recommended Fix:**
  * Follow Taste Skill § 2 (`layout-v4.md`): Use a strict single-screen section structure with deliberate padding tokens (`padding-top: var(--nav-height) + 24px`, `padding-bottom: 32px`). Avoid fixed vertical clamping (`lg:h-...`) without overflow accommodation.

#### Issue L-4: CenterPane Squeeze in 3-Pane Workbench Mode (P1)
* **Location:** `CircuitLab.tsx` lines 654–710.
* **Observed Defect:**
  * In Workbench mode, `ResizablePanelGroup` divides the horizontal screen into:
    * Left Panel (Parameters): 22% (min 18%, min 270px)
    * Center Panel (Schematic & Derivations): ~37%
    * Right Panel (Waveforms & Results): ~41%
  * On a 1080p display (1920x1080) or smaller 1366x768 screen, the CenterPanel width is compressed down to ~350px.
  * Inside CenterPane, the DerivationPane has `max-w-3xl mx-auto` and `pl-7` indentation. Long LaTeX formulas (like multi-term Thévenin or transconductance equations) overflow and spawn horizontal scrollbars on every single formula step!
* **Recommended Fix:**
  * Default to the focused single-canvas `Tabs` mode (which FluxLab already features).
  * In Workbench mode, enforce minimum pane widths (`minSize={420px}`) or stack Schematic and Derivations into tabbed sub-panes rather than splitting vertically and horizontally at the same time.

#### Issue L-5: Wheel-Scroll Hijacking in PlotPane (P1)
* **Location:** `PlotPane.tsx` lines 325–331, 360–366, 395–401, 430–436.
* **Observed Defect:**
  * When viewing "All plots" in `PlotPane`, multiple charts are stacked vertically in a scrollable area.
  * As the user scrolls vertically with their trackpad or mouse wheel, moving the cursor over any Plotly chart causes Plotly to intercept the wheel event, zooming the chart instead of scrolling the page.
* **Recommended Fix:**
  * Set `config={{ ...plotConfig, scrollZoom: false }}` by default. Reserve zoom interactions for the enlarged plot modal or explicit toolbar tools.

---

### 3.3. Color, Surfaces & Accessibility Audit

#### Issue C-1: Scattered Palette Roles & Hardcoded Hex Values
* **Rule Reference:** `unslop` § 2 (Color) & `tokens.md` (Neutral ramps: Graphite / Ink):
  > *"Build from one neutral ramp... Three text roles, primary, secondary and muted. Not ten slightly different lavenders or hardcoded slates."*
* **Current State:**
  * Primary background is defined in `index.css` as `hsl(220 16% 8%)`.
  * However, multiple components introduce ad-hoc colors outside the Tailwind system:
    * `Home.tsx` schematic SVG: hardcoded stroke `#94a3b8`, `#64748b`, `#10b981`.
    * `Nodes.tsx`: hardcoded `WIRE_STROKE = '#cbd5e1'`, `COMPONENT_STROKE = '#10b981'`.
    * `PlotPane.tsx`: hardcoded `SECONDARY = '#38bdf8'`, `TEXT_COLOR = '#f0f2f5'`, `MUTED = '#9ca3af'`.
    * `PlotPane.tsx` line 173: `hsl(${200 + i * 25}, 70%, ${50 + i * 4}%)` generating a rainbow sequence for transistor curves.
    * `DerivationPane.tsx`: `\textcolor{#10b981}{...}` and `\textcolor{#f59e0b}{...}` hardcoded in LaTeX rendering.
* **Recommended Fix:**
  * Normalize all canvas, SVG, and plot colors to map directly to CSS variables (`hsl(var(--primary))`, `hsl(var(--muted-foreground))`, `hsl(var(--border))`).
  * For multi-trace plots (like Ic-Vce curves), use tonal steps within one neutral-to-accent palette rather than multi-hue rainbow curves.

#### Issue C-2: Low Contrast on Secondary & Muted Copy
* **Current State:**
  * Combinations like `text-muted-foreground/75` (hsl(218 12% 62%) with 75% opacity) over `bg-card/40` or `bg-secondary/40` produce an effective contrast ratio of approximately ~3.2:1 to ~3.4:1.
  * When combined with `text-[10px]` or `text-[11px]` font sizes, this violates WCAG 2.1 AA requirements (4.5:1 for normal body text).
* **Recommended Fix:**
  * Discontinue stacking opacity modifiers (`/60`, `/75`) on text that is already styled with `--muted-foreground`. Reserve opacity for subtle borders and background washes only.

---

### 3.4. Motion, Micro-interactions & Taste Standards

#### Issue M-1: Generic `transition-all` Animations
* **Rule Reference:** `unslop` § 9 (Motion) & `taste skill` House Rule 5:
  > *"Remove `transition-all`... Transition color, background, border, opacity and transform, and name them specifically. Never animate width, height, or layout properties."*
* **Current State:**
  * In `Home.tsx` line 293: `<path ... className="transition-all duration-75" />` (triggering full browser layout recalculations on every slider tick).
  * In `Home.tsx` line 425: `ArrowRight className="... transition-all"`.
  * In `CircuitLab.tsx` line 214: `transition-all duration-150 ease-out` on tab buttons.
* **Recommended Fix:**
  * Replace with targeted transitions: `transition-[color,background-color,border-color]` or `transition-transform`.

#### Issue M-2: Missing Tactile Feedback on Parameter Sliders
* **Rule Reference:** `taste skill` House Rule 5 (Hover micro-animations & active steps):
* **Current State:**
  * Sliders in `ParameterInput.tsx` have `cursor-grab active:cursor-grabbing`, but the slider track and thumb lack fine numeric tooltip cues during active drag.
  * Fast dragging on mobile touchscreens can cause accidental vertical scrolling of the parent `ScrollArea`.
* **Recommended Fix:**
  * Add `touch-action: pan-y` / `touch-none` on the active slider handle.
  * Implement instant numeric readouts beside the thumb or live tabular updates.

---

## 4. Component-by-Component Redline Inventory

```
FluxLab Application Structure
├── Home.tsx (Landing Page)
│   ├── [Fix] Remove 'lg:h-[calc(100svh-3rem)]' vertical clipping
│   ├── [Fix] Unify text scale (eliminate text-[9px], text-[10px], text-[11px])
│   ├── [Fix] Replace middle-dot strings ('A · B · C') with clean badges
│   └── [Fix] Remove 'transition-all duration-75' on SVG dynamic paths
│
├── CircuitLab.tsx (Main Workspace Shell)
│   ├── [Fix] TabMenuBar: Hide long badge pills on mobile to prevent 'eters' truncation
│   ├── [Fix] Remove glowing box-shadow on active indicator
│   ├── [Fix] Increase touch target heights to >= 36px/40px on mobile
│   └── [Fix] Constrain Workbench mode minimum panel widths
│
├── ControlPanel.tsx & ParameterInput.tsx
│   ├── [Fix] P0 Bug: Resolve Switch overlap over numeric input on mobile
│   ├── [Fix] Strip repetitive AppCard wrappers around every single slider
│   └── [Fix] Group components by functional section with clean hairlines
│
├── DerivationPane.tsx
│   ├── [Fix] Remove padded '01', '02' markers (replace with plain Step 1 or title)
│   ├── [Fix] Replace hardcoded LaTeX hex colors with CSS variable tokens
│   └── [Fix] Reduce left indentation (pl-7) to prevent formula clipping in narrow panes
│
├── PlotPane.tsx
│   ├── [Fix] Disable scrollZoom on inline charts to prevent mouse-wheel scroll hijacking
│   ├── [Fix] Replace rainbow Ic-Vce curves with calibrated tonal steps
│   └── [Fix] Responsive wrap on Oscilloscope Mode controls in the enlarge dialog
│
├── ResultsSummary.tsx & MetricCard.tsx
│   ├── [Fix] Consolidate 12+ individual MetricCards into a cohesive telemetry data sheet
│   └── [Fix] Enforce tabular numbers and uniform unit alignments
│
└── NotFound.tsx
    ├── [Fix] Replace apologizing 'Oops!' copy with direct technical redirection
    └── [Fix] Correct background color from bg-muted to bg-background
```

---

## 5. Recommended Token & System Adjustments

### 5.1. Typography System (`tokens.md` alignment)
```css
/* Recommended Type System */
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', SFMono-Regular, monospace;

/* Font Scales */
--text-micro:   11px / line-height 16px; /* units, kbd, meta tags */
--text-caption: 12px / line-height 16px; /* secondary labels, descriptions */
--text-ui:      13px / line-height 18px; /* parameter labels, table cells, inputs */
--text-body:    14px / line-height 20px; /* prose, guides, dialog copy */
--text-subhead: 16px / line-height 22px; /* card titles, section headers */
--text-title:   20px / line-height 26px; /* primary pane titles */
--text-display: 36px / line-height 40px; /* landing hero title */
```

### 5.2. Radii Math (`Nested Radius Rule`)
```css
/* Outer Panel: 12px → Inner Container: 8px → Inner Control: 4px */
--radius-panel:   12px;
--radius-card:    8px;
--radius-control: 6px;
--radius-tag:     4px;
```

### 5.3. Spacing Grid (Strict 4px scale)
* Inside inputs & buttons: `h-8` (32px) or `h-9` (36px), horizontal padding `px-3` (12px).
* Between related list items: `gap-2` (8px).
* Between component groups: `space-y-4` (16px).
* Pane edges: `p-3` (12px) on mobile, `p-4` (16px) or `p-6` (24px) on desktop.

---

## 6. Verification & Implementation Priority Roadmap

1. **Sprint 1: Critical Bug Fixes (P0)**
   - Fix `ParameterInput.tsx` layout structure so bypass switches never collide with numeric inputs.
   - Refactor `CircuitLab.tsx` `TabMenuBar` for mobile: hide verbose badge text on mobile viewports so tabs remain visible and accessible without truncation.

2. **Sprint 2: Unslop & Typography Craft Pass (P1 & P2)**
   - Remove SaaS-card repetition in `ControlPanel.tsx` and `ResultsSummary.tsx`. Convert parameter list and results to continuous, calibrated instrument panels.
   - Bump all `text-[9px]`, `text-[10px]`, and `text-[11px]` to the standardized 11px/12px/13px scale; eliminate negative tracking on small text.
   - Remove the glowing shadow from the active channel indicator dot.

3. **Sprint 3: Layout & Responsive Polishing (P1 & P2)**
   - Resolve `Home.tsx` fixed height overflow on 1366x768 / 1440x900 screens.
   - Set `scrollZoom: false` on inline Plotly charts in `PlotPane.tsx`.
   - Update `NotFound.tsx` copy and background styling to match the rest of the application.

4. **Sprint 4: Homepage Cards Deepthink & Breathing Room Pass (Completed)**
   - **Hero Instrument Workbench:** Removed squashed side-by-side SVG cards. Integrated into a singular full-width CRT oscilloscope viewport with authentic phosphor glow and graticule grid, accompanied by an open horizontal telemetry deck.
   - **Circuit Catalog (`#circuits`):** Transitioned from cramped 4-column layout (`xl:grid-cols-4 gap-3.5`) with 20 noisy arrows and dividers to a spacious 3-column architectural catalog (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`) featuring 24px padding (`p-6`), uppercase monospace category tags, and unboxed technical specs.
   - **Architecture Feature Pillars:** Eliminated cookie-cutter SaaS cards (icon inside rounded square + border box). Replaced with 3 airy, open engineering pillars (`01 / INTERFACE`, `02 / MATHEMATICS`, `03 / SIMULATION`) with live KaTeX derivations and graticule frequency diagrams.
