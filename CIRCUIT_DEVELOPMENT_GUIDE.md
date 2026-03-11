# Circuit Development Guide

This document explains how circuit components are structured, processed, and rendered in the FluxLab simulator. It serves as a comprehensive guide for adding new circuits to the application.

## 1. Overview

The pipeline for a circuit component follows a unidirectional flow from definition to rendering.

**Pipeline Flow:**
`Circuit Definition → Parameter Input → Calculation Engine → Graph Generation → UI Rendering`

1.  **Circuit Definition:** A circuit is defined by a `CircuitTemplate` and a `SolverFn`. The template specifies the metadata (name, category), required components (resistors, voltage sources, BJT parameters), and the types of analysis supported.
2.  **Parameter Input:** The user interacts with sliders and toggles in the `ControlPanel`. These inputs are managed by the `useCircuitSolver` hook, mapping directly to the `ComponentDef`s defined in the template.
3.  **Calculation Engine:** The `SolverFn` is invoked whenever a parameter changes. It receives the current parameter values, executes all mathematical calculations, and returns a `SolverOutput` containing derived values, graph data points, and formatted step-by-step derivations.
4.  **Graph Generation:** The calculation engine explicitly constructs datasets for plots (e.g., Bode plots, Ic vs Vce curves, transient responses, and custom XY plots).
5.  **UI Rendering:** The React frontend consumes the `SolverOutput`. The `DerivationPane` renders the mathematical steps using KaTeX, while the `PlotPane` renders the generated datasets using Plotly.

## 2. Circuit File Structure

Circuits are located in the `src/circuits/` directory. For simple circuits, a single file is often sufficient. For complex circuits, you can split definitions, calculations, and derivations into multiple files within a dedicated folder.

### Basic Single-File Structure
```
src/
└── circuits/
    ├── myNewCircuit.ts   # Contains CircuitTemplate and SolverFn
    └── index.ts          # Registry where the circuit is exported
```

### Complex Multi-File Structure
```
src/
└── circuits/
    ├── amplifier/
    │   ├── commonEmitter.ts  # Main export file (template + solver hookup)
    │   ├── calculations.ts   # Heavy math logic
    │   ├── graphs.ts         # Data formatting for Plotly
    │   └── metadata.ts       # CircuitTemplate definition
    └── index.ts
```

*   **`metadata.ts` (or main file):** Defines the `CircuitTemplate` (name, parameters, analysis flags).
*   **`calculations.ts` (or main file):** Contains the `SolverFn` that processes inputs and generates `SolverOutput`.
*   **`index.ts`:** The central registry (`src/circuits/index.ts`). Every new circuit *must* be imported and added to the `circuits` record here to appear in the application.

## 3. Circuit Component Format

Every circuit must export two main pieces: a `CircuitTemplate` and a `SolverFn`.

### CircuitTemplate
Defines the static structure of the circuit.
*   **`circuit_id`:** Unique string identifier (e.g., `'bjt_fixed_bias'`).
*   **`name`:** Display name for the UI.
*   **`category`:** Grouping category (e.g., `'dc_biasing'`, `'amplifiers'`).
*   **`description`:** Short description shown in the UI.
*   **`components`:** Array of `ComponentDef` objects defining the interactive parameters.
*   **`analysis`:** Boolean flags (`dc_bias`, `small_signal`, `frequency_response`, `custom_plots`) indicating which UI panes and charts should be active.
*   **`configExplanation`:** (Optional) Array of sections containing markdown/text explanations of the circuit design.

### SolverFn
The calculation engine function.
*   **Signature:** `(params: Record<string, number>, options: Record<string, boolean>) => SolverOutput`
*   **Responsibility:** Takes the user's current `params` (keyed by component ID) and returns a complete `SolverOutput` object containing:
    *   `dc_bias`, `small_signal`: Key-value pairs of calculated results.
    *   `frequency_response`, `ic_vce_curves`, `transient`, `xy_plots`: Arrays of data points for the `PlotPane`.
    *   `derivation`: Array of `DerivationStep` objects for the `DerivationPane`.
    *   `operating_point`: Coordinates for the Q-point on the Ic-Vce graph.

## 4. Parameter System

Parameters are defined in the `components` array of the `CircuitTemplate`. They represent the interactive inputs (sliders, numeric fields) the user can adjust.

**Parameter Schema (`ComponentDef`):**
```js
{
  id: "RC",             // Unique key passed to the SolverFn
  type: "resistor",     // 'resistor' | 'capacitor' | 'voltage_source' | 'bjt' | 'parameter'
  label: "R_C",         // Display label (supports basic formatting)
  unit: "kΩ",           // Display unit
  value: 2.2,           // Default starting value
  min: 0.1,             // Minimum allowed value
  max: 50,              // Maximum allowed value
  step: 0.1,            // Step size for the slider
  optional?: boolean,   // If true, adds a toggle switch to enable/disable the component
  enabled?: boolean     // Default state of the toggle switch
}
```

*   **Connection to Calculations:** The `id` string (e.g., `'RC'`) is used as the key in the `params` object passed to the `SolverFn`. If `value` is `2.2`, `params.RC` will be `2.2`. *Note: Remember to scale values appropriately in your solver if your UI units are kΩ or µF.*

## 5. Calculation Pipeline

The core logic resides in the `SolverFn`. It executes on every parameter change.

`inputs (params) → derived values → output values (SolverOutput) → UI Rendering`

1.  **Extract Inputs:** Read values from the `params` object and scale them to base units (e.g., Volts, Ohms, Farads) if necessary for calculations.
    ```javascript
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // Convert kΩ to Ω
    ```
2.  **Calculate:** Perform the necessary mathematical operations.
    ```javascript
    const Ib = (VCC - 0.7) / RB;
    const Ic = params.beta * Ib;
    ```
3.  **Construct Output:** Pack the results into the `SolverOutput` structure.
    ```javascript
    return {
      dc_bias: { Ib: Ib * 1e6, Ic: Ic * 1e3 }, // Formatted back for UI display
      small_signal: {},
      frequency_response: [],
      ic_vce_curves: [],
      transient: [],
      derivation: [ /* ... */ ],
    };
    ```

The returned `SolverOutput` is immediately pushed to the React state by the `useCircuitSolver` hook, triggering a re-render of the Summary, Derivation, and Plot panes.

## 6. Graph Integration

Graphs are generated by providing specific data structures in the `SolverOutput`. The `PlotPane` component automatically renders them if the data is present and the corresponding `analysis` flags are true in the `CircuitTemplate`.

*   **Frequency Response (`frequency_response`):** Expects an array of `{ frequency, magnitude_db, phase_deg }`. Renders Bode Magnitude and Phase plots.
*   **Ic-Vce Curves (`ic_vce_curves`):** Expects an array of arrays of `{ Vce, Ic, Ib }`. Each inner array represents a single curve for a specific base current. Renders the transistor characteristic curves.
*   **Transient Response (`transient`):** Expects an array of `{ time, v_in, v_out }`. Renders a time-domain oscilloscope view.
*   **Custom XY Plots (`xy_plots`):** Expects an array of `XYPlot` objects for any arbitrary data.
    ```javascript
    {
      id: 'my_custom_plot',
      title: 'Power Dissipation vs Vce',
      xLabel: 'Vce (V)',
      yLabel: 'Power (mW)',
      data: [
        { name: 'Transistor Power', points: [{x: 1, y: 10}, {x: 2, y: 20}] }
      ]
    }
    ```

## 7. Derivation & Educational Content

The `DerivationPane` renders step-by-step mathematical explanations using KaTeX. The `derivation` array in `SolverOutput` drives this.

**Formatting Rules (`DerivationStep`):**
```javascript
{
  label: 'Base Current',                         // Title of the step
  latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',   // Symbolic formula (pure KaTeX)
  substituted: `I_B = \\frac{12 - 0.7}{470k}`,   // Formula with numeric values inserted
  result: `I_B = 24.04 \\text{ µA}`              // Final calculated result
}
```

*   **Notation:** Use standard LaTeX formatting.
*   **Highlighting:** The `DerivationPane` automatically applies a specific style (e.g., Kapton Yellow highlighting) to the `substituted` string to draw attention to the specific numbers being plugged in.
*   **Placement:** The derivations appear sequentially in the center/main content area of the application.

## 8. Complete Example Circuit

This is a minimal, complete implementation of a Fixed Bias BJT circuit.

```typescript
// src/circuits/bjtFixedBiasExample.ts
import { CircuitTemplate, SolverFn, DerivationStep } from '../types/circuit';

// 1. Define Metadata and Parameters
export const bjtFixedBiasTemplate: CircuitTemplate = {
  circuit_id: 'bjt_fixed_bias_example',
  name: 'BJT Fixed Bias Example',
  category: 'dc_biasing',
  description: 'A basic fixed-base bias circuit using VCC and RB.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 10 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false },
};

// 2. Implement the Calculation Logic
export const bjtFixedBiasSolver: SolverFn = (params) => {
  // Extract and scale inputs
  const VCC = params.VCC;
  const RB = params.RB * 1e3;
  const RC = params.RC * 1e3;
  const beta = params.beta;
  const VBE = 0.7;

  // Calculate
  const Ib = (VCC - VBE) / RB;
  const Ic = beta * Ib;
  const Vce = VCC - Ic * RC;

  // Helpers for formatting
  const fmt = (v: number) => Number(v.toPrecision(4));

  // 3. Write Derivation
  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k}`,
      result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector Current',
      latex: 'I_C = \\beta I_B',
      substituted: `I_C = ${beta} \\cdot ${fmt(Ib * 1e6)}\\text{µ}`,
      result: `I_C = ${fmt(Ic * 1e3)} \\text{ mA}`,
    }
  ];

  // 4. Return Output and Graph Configuration
  return {
    dc_bias: { Ib: fmt(Ib * 1e6), Ic: fmt(Ic * 1e3), Vce: fmt(Vce) },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) }, // Plots a Q-point marker
  };
};
```

## 9. Best Practices

*   **Naming Conventions:** Use camelCase for file names (`bjtFixedBias.ts`), IDs (`bjt_fixed_bias`), and variables.
*   **Parameter Clarity:** Ensure labels are descriptive and units are explicitly stated in the `ComponentDef`. Use sensible default values, min, max, and step sizes.
*   **Consistent Units:** Be rigorous about units internally. Common practice in this project is to convert UI units (e.g., kΩ, mA) to base units (Ω, A) at the start of the `SolverFn`, and format them back to readable units (mA, µA) right before returning them in the `SolverOutput` and derivations.
*   **Code Readability:** Use helper functions for number formatting (e.g., `toPrecision()`) to keep the derivation strings clean.
*   **Reusable Logic:** If calculating complex properties like full transistor characteristic curves, consider extracting the logic into shared utility functions if multiple circuits share the same underlying device models.

## 10. Checklist for Adding a New Circuit

Follow these steps to successfully add a new circuit:

1.  [ ] **Create File(s):** Create a new `.ts` file in `src/circuits/` (e.g., `myNewCircuit.ts`).
2.  [ ] **Define Metadata:** Implement the `CircuitTemplate` with a unique ID, descriptive name, and appropriate category.
3.  [ ] **Add Parameters:** Define all required interactive components in the `components` array.
4.  [ ] **Implement Calculation Logic:** Write the `SolverFn` to handle the mathematical model based on the input parameters.
5.  [ ] **Configure Graphs:** Populate the necessary graph arrays (`frequency_response`, `transient`, etc.) in the `SolverOutput` if applicable to the circuit type.
6.  [ ] **Write Derivation:** Add step-by-step KaTeX explanations for the calculations to the `derivation` array.
7.  [ ] **Register Circuit:** Import the template and solver into `src/circuits/index.ts` and add them to the `circuits` export object.
8.  [ ] **Test UI Integration:** Start the development server (`npm run dev`) and verify that sliders work, graphs render correctly, and derivations update in real-time without crashing.
