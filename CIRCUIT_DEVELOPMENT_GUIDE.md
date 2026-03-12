# Circuit Development Guide — Strict Template Reference

> **Purpose:** This document is the single source of truth for creating new circuit files in this project. AI agents and developers MUST follow the exact types, field names, import paths, return shapes, and registration steps described here. Any deviation will cause TypeScript compilation errors and runtime failures.

---

## Table of Contents

1. [Golden Rules](#1-golden-rules)
2. [TypeScript Types (Exact Definitions)](#2-typescript-types-exact-definitions)
3. [File Naming & Location](#3-file-naming--location)
4. [Circuit Template — Field-by-Field Specification](#4-circuit-template--field-by-field-specification)
5. [Solver Function — Field-by-Field Specification](#5-solver-function--field-by-field-specification)
6. [Derivation Steps — Formatting Rules](#6-derivation-steps--formatting-rules)
7. [Registration in index.ts](#7-registration-in-indexts)
8. [Complete Copy-Paste Templates](#8-complete-copy-paste-templates)
9. [Common Mistakes & How to Avoid Them](#9-common-mistakes--how-to-avoid-them)
10. [Checklist](#10-checklist)

---

## 1. Golden Rules

These rules are **non-negotiable**. Breaking any of them WILL cause errors.

| #  | Rule |
|----|------|
| 1  | **Import path is always `'@/types/circuit'`** — never `'./types'`, `'../types/circuit'`, or any relative path. |
| 2  | **Import only what exists.** The valid imports are: `CircuitTemplate`, `SolverFn`, `DerivationStep`, `SolverOutput`, `FrequencyPoint`, `IcVcePoint`, `TransientPoint`, `XYPlot`, `XYPlotData`, `XYPoint`, `InsightRule`, `ConfigSection`. Never import a type that does not exist in `src/types/circuit.ts`. |
| 3  | **Components use `value`, not `default`.** The field for the initial slider value is called `value`. |
| 4  | **Components MUST include `type`.** Every `ComponentDef` requires a `type` field: `'resistor'`, `'capacitor'`, `'voltage_source'`, `'bjt'`, or `'parameter'`. |
| 5  | **`configExplanation` is `ConfigSection[]`** — an array of `{ title: string, content: string }` objects. It is NOT an array of strings. |
| 6  | **`derivation` uses `{ label, latex, substituted?, result? }`** — NOT `{ step, equation }` or any other shape. |
| 7  | **The solver function type is `SolverFn`**, typed as `(params, options) => SolverOutput`. The solver MUST NOT define its own custom parameter types. |
| 8  | **All `SolverOutput` fields are required** (even if empty). You must always return: `dc_bias`, `small_signal`, `frequency_response`, `ic_vce_curves`, `transient`, `derivation`. Optional fields: `xy_plots`, `operating_point`. |
| 9  | **Export exactly two things** from each circuit file: the template (`export const xxxTemplate`) and the solver (`export const xxxSolver`). Both must be `export const`. |
| 10 | **Register in `src/circuits/index.ts`** with a string key matching `circuit_id`. |

---

## 2. TypeScript Types (Exact Definitions)

These are copied verbatim from `src/types/circuit.ts`. Your code MUST conform to these — do not invent new fields or change field names.

### ComponentDef
```typescript
interface ComponentDef {
  id: string;                        // Unique key, used in params object (e.g., 'VCC', 'RB', 'beta')
  type: 'resistor' | 'capacitor' | 'voltage_source' | 'bjt' | 'parameter';
  label: string;                     // Display label, supports LaTeX subscripts (e.g., 'V_{CC}', 'R_B', 'β')
  unit: string;                      // Display unit (e.g., 'V', 'kΩ', 'µF', '' for dimensionless)
  value: number;                     // ⚠️ DEFAULT VALUE — NOT called 'default'
  min: number;                       // Slider minimum
  max: number;                       // Slider maximum
  step: number;                      // Slider step size
  optional?: boolean;                // If true, adds a toggle to enable/disable this component
  enabled?: boolean;                 // Default toggle state (only relevant if optional is true)
  description?: string;              // Optional tooltip description
}
```

### AnalysisFlags
```typescript
interface AnalysisFlags {
  dc_bias: boolean;
  small_signal: boolean;
  frequency_response: boolean;
  custom_plots?: boolean;            // Set to true if you use xy_plots
}
```

### ConfigSection
```typescript
interface ConfigSection {
  title: string;                     // Section heading (e.g., 'Configuration Description')
  content: string;                   // Explanation text (plain text or LaTeX)
}
```

### InsightRule
```typescript
interface InsightRule {
  paramId: string;                   // The component ID this rule applies to
  direction: 'increase' | 'decrease'; // Which direction triggers these messages
  messages: string[];                // Bullet points explaining what happens and why
}
```

### CircuitTemplate
```typescript
interface CircuitTemplate {
  circuit_id: string;                // Unique snake_case ID (e.g., 'bjt_fixed_bias_dc')
  name: string;                      // Human-readable display name
  category: string;                  // Grouping category (e.g., 'dc_biasing', 'analog_amplifier', 'basic_devices')
  description: string;               // Short description for the UI
  components: ComponentDef[];        // Interactive parameters
  analysis: AnalysisFlags;           // Which UI panes to activate
  configExplanation?: ConfigSection[];  // ⚠️ Array of { title, content } objects — NOT string[]
  insights?: InsightRule[];          // Optional parameter insight rules
}
```

### DerivationStep
```typescript
interface DerivationStep {
  label: string;                     // Step title (e.g., 'Base Current')
  latex: string;                     // Symbolic KaTeX formula (e.g., 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}')
  substituted?: string;              // Formula with numeric values plugged in
  result?: string;                   // Final computed result string
  description?: string;              // Plain-text explanation of what this step does and why
}
```

### SolverOutput (COMPLETE — all fields shown)
```typescript
interface SolverOutput {
  dc_bias: DCBiasResult;             // REQUIRED — use {} if not applicable
  small_signal: SmallSignalResult;   // REQUIRED — use {} if not applicable
  frequency_response: FrequencyPoint[];  // REQUIRED — use [] if not applicable
  ic_vce_curves: IcVcePoint[][];     // REQUIRED — use [] if not applicable
  transient: TransientPoint[];       // REQUIRED — use [] if not applicable
  xy_plots?: XYPlot[];               // OPTIONAL — include only if custom_plots is true
  derivation: DerivationStep[];      // REQUIRED — always include at least one step
  operating_point?: { Vce: number; Ic: number };  // OPTIONAL — for Q-point marker on graphs
}
```

### Supporting Data Types
```typescript
interface DCBiasResult {
  Vth?: number; Rth?: number; Ib?: number; Ic?: number; Ie?: number;
  Vce?: number; Vc?: number; Ve?: number;
  [key: string]: number | undefined;  // Allows custom keys like ICsat, Vb, etc.
}

interface SmallSignalResult {
  gm?: number; r_pi?: number; Av_midband?: number; Ai?: number;
  Zin?: number; Zout?: number;
  [key: string]: number | undefined;
}

interface FrequencyPoint { frequency: number; magnitude_db: number; phase_deg: number; }
interface IcVcePoint { Vce: number; Ic: number; Ib: number; }
interface TransientPoint { time: number; v_in: number; v_out: number; }
interface XYPoint { x: number; y: number; }
interface XYPlotData { name: string; points: XYPoint[]; }
interface XYPlot { id: string; title: string; xLabel: string; yLabel: string; data: XYPlotData[]; }
```

### SolverFn
```typescript
type SolverFn = (
  params: Record<string, number>,
  options: Record<string, boolean>
) => SolverOutput;
```

---

## 3. File Naming & Location

| Convention | Example |
|---|---|
| Files go in `src/circuits/` | `src/circuits/bjtFixedBiasDC.ts` |
| File names use **camelCase** | `bjtEmitterBiasDC.ts`, `rcLowPass.ts` |
| One circuit per file (template + solver) | — |
| Template export name: `export const <descriptiveName>Template` | `bjtFixedBiasDcTemplate` |
| Solver export name: `export const <descriptiveName>Solver` | `bjtFixedBiasDcSolver` |
| `circuit_id` uses **snake_case** | `'bjt_fixed_bias_dc'` |

---

## 4. Circuit Template — Field-by-Field Specification

```typescript
export const myCircuitTemplate: CircuitTemplate = {
  // 1. UNIQUE IDENTIFIER — snake_case, must match the key used in index.ts
  circuit_id: 'my_circuit_id',

  // 2. DISPLAY NAME — shown in the UI sidebar/header
  name: 'My Circuit Name',

  // 3. CATEGORY — used for grouping in the sidebar
  //    Known categories: 'dc_biasing', 'analog_amplifier', 'basic_devices'
  category: 'dc_biasing',

  // 4. DESCRIPTION — short text shown in UI
  description: 'One-line description of what this circuit does.',

  // 5. COMPONENTS — each becomes a slider in the control panel
  components: [
    //  ┌─────── id: key in the params object passed to solver
    //  │           ┌─── type: REQUIRED, one of the 5 allowed types
    //  │           │                    ┌─── label: display text (supports LaTeX subscripts)
    //  │           │                    │            ┌─── unit: display unit
    //  │           │                    │            │       ┌── value: DEFAULT (⚠️ NOT 'default')
    //  │           │                    │            │       │     ┌── min
    //  │           │                    │            │       │     │    ┌── max
    //  │           │                    │            │       │     │    │      ┌── step
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 },
    { id: 'RB',  type: 'resistor',       label: 'R_B',    unit: 'kΩ', value: 240, min: 10, max: 2000, step: 1 },
    { id: 'RC',  type: 'resistor',       label: 'R_C',    unit: 'kΩ', value: 2.2, min: 0.1, max: 20, step: 0.1 },
    { id: 'beta', type: 'parameter',     label: 'β',      unit: '',   value: 50, min: 10, max: 300, step: 1 },
    // Optional toggleable component:
    // { id: 'CE', type: 'capacitor', label: 'C_E', unit: 'µF', value: 100, min: 0.1, max: 1000, step: 1, optional: true, enabled: true },
  ],

  // 6. ANALYSIS FLAGS — control which UI panes appear
  analysis: {
    dc_bias: true,             // Show DC bias results table
    small_signal: false,       // Show small-signal results table
    frequency_response: false, // Show Bode plot
    custom_plots: false,       // Show custom XY plots (set true if returning xy_plots)
  },

  // 7. CONFIG EXPLANATION (optional) — educational text sections
  //    ⚠️ MUST be ConfigSection[] = Array of { title: string, content: string }
  //    ⚠️ NOT a string array
  configExplanation: [
    {
      title: 'Configuration Description',
      content: 'Explanation of this circuit topology and how it works.',
    },
    {
      title: 'Notes and Considerations',
      content: 'Important design notes, stability concerns, practical considerations.',
    },
  ],

  // 8. INSIGHTS (optional) — dynamic bullet points when a user slides a parameter
  insights: [
    {
      paramId: 'RB',                   // Must match an 'id' in components array
      direction: 'increase',           // 'increase' or 'decrease'
      messages: [                      // Array of plain strings
        'Base current (Ib) decreases',
        'Collector current (Ic) decreases proportionally',
        'The operating point moves closer to cutoff',
      ],
    },
  ],
};
```

---

## 5. Solver Function — Field-by-Field Specification

```typescript
// ⚠️ Type is SolverFn — do NOT write a custom function signature
export const myCircuitSolver: SolverFn = (params, options) => {
  // ─── STEP 1: EXTRACT & SCALE INPUTS ───
  // params keys match the 'id' fields from your components array.
  // ALWAYS scale to base SI units for calculations.
  const VCC  = params.VCC;           // Already in Volts
  const RB   = params.RB * 1e3;     // kΩ → Ω
  const RC   = params.RC * 1e3;     // kΩ → Ω
  const beta = params.beta;
  const VBE  = 0.7;                 // Or params.VBE if it's a component

  // For optional components, check options:
  // const rlEnabled = options.RL !== false;
  // const RL = rlEnabled ? params.RL * 1e3 : Infinity;

  // ─── STEP 2: CALCULATIONS ───
  const Ib  = (VCC - VBE) / RB;
  const Ic  = beta * Ib;
  const Ie  = Ic + Ib;
  const Vce = VCC - Ic * RC;

  // ─── STEP 3: DERIVATION STEPS ───
  // Use the fmt/fmtE helpers for clean number formatting.
  const fmt  = (v: number, d = 4) => Number(v.toPrecision(d));
  const fmtE = (v: number) => v.toExponential(3);

  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',                              // Step title
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',       // Symbolic formula (KaTeX)
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k}`,  // Values plugged in
      result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,       // Final result
    },
    // ... more steps ...
  ];

  // ─── STEP 4: RETURN SolverOutput ───
  // ⚠️ ALL of these fields are REQUIRED (even if empty)
  return {
    dc_bias: {                          // Key-value pairs for DC results table
      Ib: fmt(Ib * 1e6),               // Values formatted for display (µA, mA, V)
      Ic: fmt(Ic * 1e3),
      Ie: fmt(Ie * 1e3),
      Vce: fmt(Vce),
    },
    small_signal: {},                   // REQUIRED — empty object if no small-signal analysis
    frequency_response: [],             // REQUIRED — empty array if no frequency response
    ic_vce_curves: [],                  // REQUIRED — empty array if no Ic-Vce curves
    transient: [],                      // REQUIRED — empty array if no transient analysis
    // xy_plots: [plotData],            // OPTIONAL — include only if analysis.custom_plots is true
    derivation,                         // REQUIRED — the derivation steps array
    operating_point: {                  // OPTIONAL — Q-point marker on graphs
      Vce: fmt(Vce),
      Ic: fmt(Ic * 1e3),
    },
  };
};
```

---

## 6. Derivation Steps — Formatting Rules

Each step in the `derivation` array MUST use this exact shape:

```typescript
{
  label: string;          // REQUIRED — title of the calculation step
  latex: string;          // REQUIRED — symbolic KaTeX formula
  substituted?: string;   // OPTIONAL — formula with numeric values filled in
  result?: string;        // OPTIONAL — final numeric answer
  description?: string;   // OPTIONAL — plain-text explanation of what this step does and why
}
```

### LaTeX Conventions

| Convention | Example |
|---|---|
| Use `\\frac{}{}` for fractions | `'I_B = \\frac{V_{CC} - V_{BE}}{R_B}'` |
| Use `\\cdot` for multiplication | `'I_C = \\beta \\cdot I_B'` |
| Use `\\text{}` for units in results | `'I_B = 24.04 \\text{ µA}'` |
| Use `\\quad` for spacing | `'I_C = 2.4 \\text{ mA} \\quad I_E = 2.42 \\text{ mA}'` |
| Subscripts with `_{}` | `'V_{CE}', 'I_{C(sat)}', 'R_{th}'` |
| Use `\\|` for parallel operator | `'R_C \\| R_L'` |

### ⚠️ WRONG (will cause errors):
```typescript
// ❌ WRONG SHAPE — these field names don't exist in DerivationStep
{ step: 'Calculate base current', equation: 'I_B = ...' }

// ❌ WRONG — 'formula' is not a valid field
{ label: 'Base Current', formula: 'I_B = ...' }
```

### ✅ CORRECT:
```typescript
// ✅ CORRECT — uses label, latex, substituted, result, and optionally description
{
  label: 'Base Current',
  latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',
  substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k}`,
  result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
  description: 'Apply KVL around the base-emitter loop. The base current is set by the voltage drop across RB.',
}
```

---

## 7. Registration in index.ts

After creating your circuit file, you MUST register it in `src/circuits/index.ts`. Follow this exact pattern:

### Step 1: Add import
```typescript
// At the top of index.ts, add your import:
import { myCircuitTemplate, myCircuitSolver } from './myCircuitFile';
```

### Step 2: Add to circuits record
```typescript
// Inside the `circuits` object, add an entry:
// ⚠️ The key MUST be a plain string — NOT a computed expression
export const circuits: Record<string, CircuitEntry> = {
  // ... existing entries ...
  my_circuit_id: { template: myCircuitTemplate, solver: myCircuitSolver },
  //  ↑ This string should match circuit_id in your template
};
```

### ⚠️ WRONG (will cause syntax errors):
```typescript
// ❌ WRONG — cannot use dot notation as object key
myCircuitTemplate.circuit_id: { template: myCircuitTemplate, solver: myCircuitSolver }

// ❌ WRONG — need square brackets for computed keys (but just use a string instead)
[myCircuitTemplate.circuit_id]: { template: myCircuitTemplate, solver: myCircuitSolver }
```

### ✅ CORRECT:
```typescript
// ✅ CORRECT — plain string key matching circuit_id
my_circuit_id: { template: myCircuitTemplate, solver: myCircuitSolver },
```

---

## 8. Complete Copy-Paste Templates

### Template A: DC Bias Circuit (Simplest)

Use this for circuits that only perform DC analysis with no plots.

```typescript
/**
 * [Circuit Name]
 * [Brief description / textbook reference]
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const myCircuitTemplate: CircuitTemplate = {
  circuit_id: 'my_circuit_id',
  name: 'My Circuit Name',
  category: 'dc_biasing',
  description: 'Short description of the circuit.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false },
  configExplanation: [
    { title: 'Configuration Description', content: 'Explanation text here.' },
  ],
  insights: [
    {
      paramId: 'RB',
      direction: 'increase',
      messages: ['Base current (Ib) decreases', 'Collector current (Ic) decreases'],
    },
  ],
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const myCircuitSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3;
  const RC = params.RC * 1e3;
  const beta = params.beta;
  const VBE = 0.7;

  const Ib = (VCC - VBE) / RB;
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Vce = VCC - Ic * RC;

  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k}`,
      result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector Current',
      latex: 'I_C = \\beta \\cdot I_B',
      substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)}`,
      result: `I_C = ${fmt(Ic * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Collector-Emitter Voltage',
      latex: 'V_{CE} = V_{CC} - I_C R_C',
      substituted: `V_{CE} = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)}`,
      result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
    },
  ];

  return {
    dc_bias: { Ib: fmt(Ib * 1e6), Ic: fmt(Ic * 1e3), Ie: fmt(Ie * 1e3), Vce: fmt(Vce) },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
  };
};
```

### Template B: Custom XY Plot Circuit (e.g., device characteristics)

Use this for circuits that render custom graphs (diode I-V, etc.) with no DC bias table.

```typescript
/**
 * [Device Name] Characteristics
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const myDeviceTemplate: CircuitTemplate = {
  circuit_id: 'my_device_chars',
  name: 'Device Characteristics',
  category: 'basic_devices',
  description: 'I-V characteristics of the device.',
  components: [
    { id: 'Is', type: 'parameter', label: 'I_s', unit: 'nA', value: 1, min: 0.01, max: 100, step: 0.1 },
    { id: 'n', type: 'parameter', label: 'n', unit: '', value: 1.5, min: 1, max: 2, step: 0.1 },
  ],
  analysis: { dc_bias: false, small_signal: false, frequency_response: false, custom_plots: true },
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));

export const myDeviceSolver: SolverFn = (params, options) => {
  const Is = params.Is * 1e-9;
  const n = params.n;

  const derivation: DerivationStep[] = [
    {
      label: 'Device Equation',
      latex: 'I = I_s \\left( e^{\\frac{V}{nV_T}} - 1 \\right)',
    },
  ];

  // Build XY plot data
  const plotData: XYPlot = {
    id: 'device_iv',
    title: 'Device I-V Characteristic',
    xLabel: 'V (V)',
    yLabel: 'I (mA)',
    data: [{ name: 'I-V Curve', points: [] }],
  };

  for (let v = 0; v <= 0.8; v += 0.01) {
    const i = Is * (Math.exp(v / (n * 0.026)) - 1);
    plotData.data[0].points.push({ x: v, y: i * 1e3 });
  }

  return {
    dc_bias: {},
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    xy_plots: [plotData],
    derivation,
  };
};
```

### Template C: Full Amplifier Circuit (DC + Small-Signal + Freq Response + Transient)

Use this for amplifier circuits that need all analysis types. See `src/circuits/bjtCeAmplifier.ts` for the full working reference. Key additions beyond Template A:

```typescript
import { CircuitTemplate, SolverFn, SolverOutput, DerivationStep, FrequencyPoint, IcVcePoint, TransientPoint } from '@/types/circuit';

// Template: set all analysis flags to true
//   analysis: { dc_bias: true, small_signal: true, frequency_response: true },

// Solver: populate all output arrays
//   return {
//     dc_bias: { ... },
//     small_signal: { gm: ..., r_pi: ..., Av_midband: ..., Zin: ..., Zout: ... },
//     frequency_response: frequencyPoints,    // FrequencyPoint[]
//     ic_vce_curves: icVceCurves,             // IcVcePoint[][]
//     transient: transientPoints,             // TransientPoint[]
//     derivation,
//     operating_point: { Vce: ..., Ic: ... },
//   };
```

---

## 9. Common Mistakes & How to Avoid Them

### ❌ Mistake 1: Wrong import path
```typescript
// WRONG:
import { CircuitTemplate, SolverOutput } from './types';
import { CircuitTemplate } from '../types/circuit';

// CORRECT:
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';
```

### ❌ Mistake 2: Using `default` instead of `value`
```typescript
// WRONG:
{ id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', default: 12, min: 1, max: 30, step: 0.1 }

// CORRECT:
{ id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 }
```

### ❌ Mistake 3: Missing `type` field on components
```typescript
// WRONG:
{ id: 'VCC', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 }

// CORRECT:
{ id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 }
```

### ❌ Mistake 4: configExplanation as string array
```typescript
// WRONG:
configExplanation: [
  "**Title:** Some explanation text.",
  "**Notes:** More text here."
]

// CORRECT:
configExplanation: [
  { title: 'Title', content: 'Some explanation text.' },
  { title: 'Notes', content: 'More text here.' },
]
```

### ❌ Mistake 5: Wrong derivation step shape
```typescript
// WRONG:
{ step: 'Calculate IB', equation: 'I_B = (VCC - VBE) / RB' }
{ step: '1. Apply KVL...', equation: '...' }

// CORRECT:
{ label: 'Base Current', latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}', substituted: '...', result: '...' }
```

### ❌ Mistake 6: Custom solver function signature
```typescript
// WRONG:
export const mySolver = (params: Record<string, number>, options: Record<string, boolean>): SolverOutput => { ... }

// CORRECT:
export const mySolver: SolverFn = (params, options) => { ... }
```

### ❌ Mistake 7: Missing required SolverOutput fields
```typescript
// WRONG — missing small_signal, frequency_response, ic_vce_curves, transient
return {
  dc_bias: { ... },
  derivation: [ ... ],
};

// CORRECT — all required fields present
return {
  dc_bias: { ... },
  small_signal: {},
  frequency_response: [],
  ic_vce_curves: [],
  transient: [],
  derivation: [ ... ],
};
```

### ❌ Mistake 8: Using dot notation as object key in index.ts
```typescript
// WRONG — syntax error
myTemplate.circuit_id: { template: myTemplate, solver: mySolver }

// CORRECT — plain string key
my_circuit_id: { template: myTemplate, solver: mySolver },
```

### ❌ Mistake 9: File has no imports or exports (global script)
```typescript
// WRONG — TypeScript treats this as a global script, causing merged declaration errors
const myTemplate = { ... };

// CORRECT — file is an ES module because of the export/import keywords
export const myTemplate: CircuitTemplate = { ... };
```

---

## 10. Checklist

Before submitting a new circuit, verify EVERY item:

- [ ] File is in `src/circuits/` with a camelCase `.ts` filename
- [ ] Import line is exactly: `import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';`
- [ ] Template is `export const xxxTemplate: CircuitTemplate = { ... }`
- [ ] `circuit_id` is unique and snake_case
- [ ] Every component has all required fields: `id`, `type`, `label`, `unit`, `value`, `min`, `max`, `step`
- [ ] Component default values use field name `value` (NOT `default`)
- [ ] Every component has a valid `type` field
- [ ] `analysis` flags are set correctly for the circuit type
- [ ] `configExplanation` (if present) is `ConfigSection[]` — array of `{ title, content }` objects
- [ ] `insights` (if present) is `InsightRule[]` — matching paramId and direction with plain string messages
- [ ] Solver is `export const xxxSolver: SolverFn = (params, options) => { ... }`
- [ ] Solver returns ALL required fields: `dc_bias`, `small_signal`, `frequency_response`, `ic_vce_curves`, `transient`, `derivation`
- [ ] Derivation steps use `{ label, latex, substituted?, result? }` shape
- [ ] Values are scaled from UI units to SI units at the start of the solver (kΩ → Ω, µF → F, etc.)
- [ ] Values are scaled back to display units in the return object (A → µA/mA, Ω → kΩ, etc.)
- [ ] Circuit is imported in `src/circuits/index.ts`
- [ ] Circuit is registered in the `circuits` record with a plain string key matching `circuit_id`
- [ ] No duplicate imports or casing mismatches in `index.ts`
