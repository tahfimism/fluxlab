# FluxLab

## Overview
FluxLab is an interactive, web-based circuit simulator designed to provide real-time mathematical derivations and graphical analysis of electronic circuits. Built with a modern React stack, it serves as an educational and engineering tool allowing users to tweak component values dynamically and instantly visualize the corresponding circuit behaviors, mathematical calculations, and performance metrics.

## Demo / Screenshots
*(Placeholder: Add link to live demo at fluxlab.nakib.tech and project screenshots here)*

## Key Features
* **Real-Time Parameter Controls**: Interactive sliders and inputs to dynamically adjust circuit component values.
* **Automated Mathematical Derivations**: Step-by-step mathematical calculations rendered cleanly using KaTeX.
* **Interactive Schematics**: Visually inspect circuit topologies via `@xyflow/react`.
* **Advanced Plotting & Graphs**: Comprehensive visual analysis including Bode Plots (Magnitude & Phase), Transient Response, and Ic vs Vce curves using `plotly.js`.
* **Dynamic Insights**: Conceptual explanations for parameter changes (increase/decrease impacts) provided dynamically.
* **Mobile-Responsive Layout**: Adaptive UI utilizing resizable panels on desktop and a strict tab-based system on mobile for seamless usability across devices.
* **Sharable Simulation States**: Export and share specific circuit configurations via URL query parameters encoded in Base64.

## System Architecture

### Major Modules
* **Core UI Layer**: React components handling layout, parameter inputs, and results display, styled with Tailwind CSS and Shadcn UI components.
* **Computation Engine**: Circuit solving and heavy mathematical computations are decoupled from the main UI thread, executing synchronously within an asynchronous WebWorker (`src/workers/solver.worker.ts`) to ensure smooth 60FPS UI performance during slider dragging.
* **Visualization Engine**: Integration of Plotly for dynamic charts, and KaTeX for inline/display math typography.
* **Circuit Registry**: A plugin-like system utilizing Vite's `import.meta.glob` to auto-register any circuit template and solver function found in the `src/circuits/` directory.

### Frontend Architecture
* **Framework**: React 18, Vite, TypeScript.
* **Routing**: `HashRouter` via `react-router-dom`, crucial for stable GitHub Pages deployment without backend fallbacks.
* **State Management**: Heavily reliant on React local state and Context, augmented by `@tanstack/react-query` for asynchronous state caching.

### Important Design Decisions
* **Performance Optimizations**: Utilizing React's `useDeferredValue` before passing large, recalculated datasets to Plotly charts to prevent UI thread blocking.
* **Safe Math Rendering**: KaTeX equations are processed via `katex.renderToString` and injected safely using `dangerouslySetInnerHTML`, averting direct DOM manipulation inconsistencies.
* **Namespace Imports**: Enforcing `import * as React from 'react'` namespace imports to prevent Vite/esbuild minification errors regarding undefined React hooks.

## Application Layout

The application employs a sophisticated responsive layout strategy:

* **Desktop Layout**: Uses a multi-pane layout powered by `react-resizable-panels`.
  * **Left Panel (Control Panel)**: Displays parameters, component values, and E-Series value snapping options.
  * **Center Panel (Analysis / Schematic)**: Features the Interactive Circuit Diagram (`@xyflow/react`) and the Derivation Analysis pane showing step-by-step KaTeX math.
  * **Right Panel (Output / Visualization)**: Hosts the comprehensive Plotly dashboard containing frequency responses, operating points, and transient data.
* **Mobile Layout**: Replaces the resizable panes with a strictly horizontal scrollable `TabsList` encompassing specific views: Parameters, Guide, Diagram, Derivation, Graphs, and Results.
* **Header / Navigation**: Contains the global Circuit Selector (searchable Shadcn `Command` Popover), "Focus Mode" toggle, "Share" link generator, and Sweep Analysis triggers.

## Repository Structure

```text
.
├── src/
│   ├── circuits/        # Dynamic circuit templates and solver functions
│   ├── components/      # Reusable React components (UI and Layout)
│   │   ├── schematic/   # @xyflow/react custom nodes and schematic logic
│   │   ├── ui/          # Standardized Shadcn UI building blocks
│   │   └── ...          # Core app components (CircuitLab, PlotPane, etc.)
│   ├── hooks/           # Custom React hooks (e.g., useCircuitSolver)
│   ├── lib/             # Utility functions and shared helpers
│   ├── pages/           # High-level page components for router (Home, Index, NotFound)
│   ├── types/           # Global TypeScript interfaces and type definitions
│   └── workers/         # WebWorkers for off-main-thread computation
├── public/              # Static assets
├── README.md            # This file
├── CIRCUIT_DEVELOPMENT_GUIDE.md # Developer documentation for adding new circuits
└── package.json         # Project dependencies and npm scripts
```

## How the Simulation/Logic Works

The simulation engine follows a highly deterministic calculation flow based on idealized analytical equations:

1. **User Interaction**: User modifies a parameter slider in the UI (`ControlPanel.tsx`).
2. **State Update**: The React state updates the active circuit parameters.
3. **Data Marshalling**: The `useCircuitSolver` hook serializes the requested circuit ID, updated parameters, and simulation options.
4. **Asynchronous Execution**: The payload is sent to the `solver.worker.ts` WebWorker.
5. **Mathematical Modeling**: The WebWorker matches the circuit ID to its corresponding mathematical solver function (e.g., `_bjtCeUnbypassedAc.ts`).
    * The solver calculates DC bias points (e.g., finding the Q-point using iterative approaches or direct substitution).
    * It computes AC small-signal models (Gain, Input/Output Impedance).
    * It generates large array structures for Frequency Responses (200+ point complex number arithmetic) and Transient Analyses.
6. **Result Formatting**: The worker formats the raw data into Plotly-friendly structures and structures LaTeX strings for the derivation steps.
7. **UI Hydration**: The worker posts the results back to the main thread. React reconciles the new data (`output`), passing it down to `DerivationPane` and `PlotPane` for display.

## Installation

Follow these steps to set up the development environment locally:

1. **Clone the repository:**
   ```bash
   git clone <repository_url>
   cd fluxlab
   ```

2. **Install dependencies:**
   Ensure you have Node.js and npm installed.
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to the local URL provided by Vite (typically `http://localhost:5173`).

## Usage

1. **Select a Circuit**: Use the dropdown selector in the top navigation bar to choose from predefined circuits (e.g., BJT Common Emitter, RC Low Pass).
2. **Tweak Parameters**: Adjust resistor, capacitor, and voltage values using the sliders in the left panel.
3. **Analyze Results**: Observe the real-time changes in the mathematical derivations (center panel) and performance graphs (right panel).
4. **Interactive Learning**: Click on parameter labels to view dynamic insight rules explaining how that specific component impacts the overall circuit.
5. **Share Configuration**: Click the "Share" button to copy a URL encoding your exact parameter state.

## Development Notes

* **Adding New Circuits**: To add a new circuit, you must define a `CircuitTemplate` and `SolverFn` inside the `src/circuits/` directory. The application will auto-discover and register them via Vite's `import.meta.glob`. Refer to `CIRCUIT_DEVELOPMENT_GUIDE.md` for a comprehensive breakdown.
* **Component Styling**: All core components should use wrapper components (e.g., `AppCard`, `MetricCard`) to maintain the strict professional engineering dark theme. Do not modify the generic Shadcn UI components directly.
* **Routing Constraints**: Due to `HashRouter`, avoid standard HTML anchor links (`<a href="#id">`); use programmatic scrolling via `onClick` events instead.
* **Worker Communications**: All new heavy math computations should be integrated into the existing WebWorker pattern to maintain UI responsiveness.

## Current Limitations

Based on the current architecture and codebase:
* **Synchronous Math Constraints**: While offloaded to a WebWorker, the solver functions calculate static, idealized equations synchronously. Complex circuits or high-fidelity sweeps can still cause noticeable calculation latency.
* **No Real SPICE Engine**: The mathematical models rely on hardcoded, idealized algebraic formulas rather than a true nodal analysis matrix solver (like Ngspice), limiting extreme edge-case accuracy.
* **Lack of Persistent Storage**: Configurations are only saved via URL state; there is no backend database to persistently save or catalog user circuits.
* **Static Topology**: Users are restricted to the predefined circuit templates; they cannot drag-and-drop custom components to create entirely novel circuit topologies.

## Future Improvements

* **WebAssembly SPICE Integration**: Compile a true SPICE engine (like Ngspice) to Wasm for exact nodal analysis and custom circuit building capabilities.
* **Monte Carlo Analysis**: Add tolerance variables to components (e.g., 5% resistors) and run multiple automated iterations to plot shaded probability regions on the graphs.
* **Sweep Analysis Dashboard**: Fully expose a UI to run multi-parameter sweeps and generate 3D surface plots or family-of-curve traces.
* **AudioContext Integration**: Pipe real-time digital audio signals through the circuit transfer functions using the Web Audio API for interactive filter testing.

## Contributing

1. Fork the repository.
2. Create a new branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes following standard conventions.
4. Ensure all programmatic checks, typescript compilation, and tests pass (`npm run test`).
5. Push to the branch (`git push origin feature/amazing-feature`).
6. Open a Pull Request.

## License

*(Placeholder: Add relevant open-source license information here, e.g., MIT License)*
