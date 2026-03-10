# Red Sky Circuit Lab — Implementation Plan

## Overview

A dark, aerospace-grade circuit pseudo-simulator for ECE students. Three-pane layout: circuit controls (left), LaTeX derivations (center), Plotly charts (right). All computation runs client-side in TypeScript with a modular solver architecture that can be swapped for a backend API later.

## Design System

- **Dark-only** interface on `#0A0A0B` background with `#2A2A2D` structural borders
- **Accent**: `#FF3300` (Red Sky) for interactive elements and live plot curves
- **Text**: `#E0E0E0` (Chalk White) for primary content
- **Highlight**: `#FFD700` (Kapton Tape Yellow) for substituted values in derivations
- **Fonts**: JetBrains Mono (UI/data), Crimson Pro (prose/derivations)
- 1px solid borders only, no shadows, no smooth animations

## Layout

Fixed 3-pane horizontal split (no scroll on left/right, center scrolls):

- **Left (25%)**: Circuit schematic (SVG) + component sliders/toggles
- **Center (40%)**: Step-by-step KaTeX derivations with numeric substitution highlights
- **Right (35%)**: Stacked Plotly charts (Bode magnitude/phase, Ic-Vce, transient)

Top bar: circuit selector dropdown + export PDF button. No tabs, no modals, no hamburger menus.

## New Dependencies

- `plotly.js` + `react-plotly.js` — scientific charting
- `katex` + `react-katex` — LaTeX rendering
- `html2pdf.js` or `jspdf` — PDF export

## Circuit Data (JSON Templates)

Three initial circuits stored as TypeScript modules in `/src/circuits/`:

1. **BJT Voltage-Divider CE Amplifier** — full DC bias, small-signal, frequency response
2. **Emitter Follower (CC Amplifier)** — DC bias, gain ≈ 1, impedance analysis
3. **RC Low-Pass Filter** — frequency response, cutoff frequency, Bode plot

Each template defines: components (with min/max/default), optional components, equation templates, derivation step templates, and analysis flags.

## Solver Engine (TypeScript)

Modular solver in `/src/solver/`:

- **DC Bias**: Thevenin equivalent → Ib, Ic, Vce, operating point
- **Small Signal**: gm, rπ, midband gain (respects bypass cap toggling)
- **Frequency Response**: Transfer function H(jω), compute magnitude/phase over frequency vector
- **Parameter Sweep**: Vary one parameter, return array of results
- **Derivation Generator**: For each calculation step, output LaTeX string with numeric substitution highlighted in yellow

A `SolverInterface` abstraction allows future replacement with an API call.

## Key Features

### Interactive Controls (Left Pane)

- Sliders for each component value (R1, R2, RC, RE, CE, VCC, β) with real-time updates
- Toggle switches for optional components (bypass cap, coupling caps, load resistor)
- Numeric input alongside each slider for precise values
- All controls always visible — no hidden settings

### Live Derivations (Center Pane)

- Step-by-step KaTeX-rendered equations
- When a value changes, the substituted number flashes `#FFD700` (Kapton Yellow)
- Scrollable pane showing DC bias → small signal → frequency response derivation chain

### Charts (Right Pane)

- **Bode Plot**: Magnitude (dB) and Phase (degrees) vs frequency (log scale)
- **Ic-Vce Curves**: Family of curves for different Ib values with operating point marked
- **Transient Waveform**: Input/output voltage vs time
- All plots use `#FF3300` for active curves, `#2A2A2D` grid, dark background
- Parameter sweep mode: overlay multiple curves

### "Trace-Wire" Signature Interaction

When a slider moves: the slider glows `#FF3300`, the corresponding value in derivations flashes `#FFD700`, and the affected plot curve updates instantly — all simultaneously.

### PDF Export

Generate a lab-report-style PDF with light background containing: circuit name, component values table, full derivation steps, and chart snapshots.

### Circuit Selector

Dropdown at top to switch between the 3 circuits. Extensible — adding a new circuit means adding one template file and one solver module.

## File Structure

```
src/
  circuits/          — Circuit JSON templates
  solver/            — Computation engine (dc, smallSignal, freqResponse, sweep)
  components/
    CircuitLab.tsx   — Main 3-pane layout
    SchematicView.tsx — SVG circuit display
    ControlPanel.tsx  — Sliders + toggles
    DerivationPane.tsx — KaTeX step rendering
    PlotPane.tsx      — Plotly charts
    CircuitSelector.tsx
    PDFExport.tsx
  hooks/
    useCircuitSolver.ts — Connects controls → solver → outputs
  types/
    circuit.ts        — TypeScript interfaces for circuit templates
```

## Pages

- `/` — Main circuit lab (the 3-pane interface)
- Circuit switching happens inline via the selector, not via routing

&nbsp;

changes in the above plan:  
The plan looks solid. A few refinements before proceeding:

1. **Keep** `SolverInterface` **strict; all solver outputs (DC, AC, derivation, plots) must follow a uniform structure.**
2. **Circuit JSON must include** `optionalComponents` **metadata for toggling logic.**
3. **Charts: Bode plots with log-scale X-axis, Ic-Vce curves with multi-Ib traces, transient plots supporting sweep overlays; all data from solver.**
4. **PDF export: high-res charts and rendered KaTeX derivations.**
5. **Live derivations: numeric substitutions flash in** `#FFD700` **triggered from solver output; ensure low latency.**
6. **Extensibility: new circuit = JSON + optional solver; frontend unchanged.**
7. **Plotly.js bundle: consider dynamic import to keep initial bundle light.**

Implement these adjustments and confirm before scaffolding full frontend + solver.