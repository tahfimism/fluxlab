# FluxLab Feature Specification

## 1. Project Overview

**What the system does:**
FluxLab is an interactive, web-based electronic circuit simulator. It allows users to visualize and analyze various electronic circuits by adjusting component values in real-time and observing the mathematical derivations, operating points, and generated graphs such as Bode plots and transient responses.

**Its primary purpose:**
The primary purpose of FluxLab is educational. It serves to bridge the gap between static circuit diagrams in textbooks and complex, full-fledged SPICE simulators. It provides immediate, step-by-step mathematical feedback and visual graphing to help users build an intuition for how component choices affect circuit behavior.

**The type of users it targets:**
*   Electrical engineering students
*   Hobbyists and makers
*   Educators looking for interactive demonstration tools

**Core concept of the platform:**
The core concept is "Unidirectional Data Flow for Circuit State." A defined circuit model (Template + Solver) takes user-defined component values (Parameters), processes them through hardcoded mathematical formulas (Engine), and outputs multiple artifacts: DC bias points, small-signal models, step-by-step symbolic/numeric math derivations (KaTeX), and dataset arrays for plotting (Plotly.js).

---

## 2. Feature Inventory

### Major Product Features
*   **Circuit Simulation Engine:** Real-time calculation of circuit parameters based on user inputs.
*   **WebWorker Computation Engine:** Heavy mathematical calculations, frequency responses, and transient arrays are offloaded to an asynchronous WebWorker (`solver.worker.ts`), preventing UI thread blocking and ensuring smooth 60FPS interactions.
*   **Mathematical Derivations:** Step-by-step rendering of the math used to solve the circuit using KaTeX.
*   **Interactive Graphing (Plotly.js):** Dynamic charts for frequency response (Bode plots), device characteristics (Ic-Vce curves), and transient responses.
*   **Oscilloscope Mode:** A specialized view within the Transient Response plot that mimics a physical oscilloscope with adjustable Time/Div and Volts/Div controls.
*   **Advanced Analysis (Sweep & Monte Carlo):** Analyze parameter sweeps or perform tolerance analysis (Monte Carlo simulations) using Gaussian distributions.
*   **Standard E-Series Value Snapping:** Toggle an option to snap slider values to commercially available standard component values (E12, E24, E96 series).
*   **State Sharing:** Generating a sharable URL that encodes the current circuit parameters.

### Sub-features & UI Components
*   **Home Dashboard:** Grid layout of available circuits categorized by type (e.g., DC Biasing, Amplifiers).
*   **Circuit Workspace (Lab View):** A responsive, multi-pane or tabbed layout for interacting with a specific circuit.
*   **Parameter Controls:** Sliders, numeric inputs, and toggle switches for adjusting component values (Resistance, Voltage, Beta).
*   **Dynamic Insights:** Modals triggered by clicking a parameter label that provide conceptual explanations for how increasing or decreasing that parameter affects the circuit.
*   **Configuration Guide:** Context-specific markdown explanations for the active circuit presented cleanly using Card styles.
*   **Interactive Schematic Viewer:** A React Flow-based canvas that renders circuit topology and updates component values visually in real-time.
*   **Results Summary Panel:** Compact numeric readouts for DC Bias and Small Signal results.
*   **Expandable Plots:** Modal overlays to view Plotly graphs in a large, full-screen view.

### Interactions & Data Handling
*   **Real-time updates:** Sliding a parameter control dispatches a calculation request to the WebWorker, recalculates the solver, and immediately re-renders plots (using `useDeferredValue`) and derivations.
*   **Tabbed/Column Layout Toggle:** Users can switch between a standard 3-column view, a Focus Mode, and a single-column tabbed view (forced on mobile).
*   **Focus Mode:** Hides the left control panel, optimally displaying the Interactive Schematic and Graphs for an uncluttered analysis workspace.
*   **Panel Collapsing:** Left and right sidebars can be hidden manually to focus on the derivation or schematic.

### Circuit Calculation Features
*   DC Bias operating point calculation
*   Small Signal model parameter derivation (gm, r_pi, Av, Zin, Zout)
*   Frequency Response generation (Magnitude and Phase)
*   Device Characteristics generation (e.g., Ic vs Vce curves)
*   Transient Response generation (Time vs Voltage)

---

## 3. Detailed Feature Breakdown

### Home Dashboard
*   **Description:** The landing page displaying all available circuits organized by category.
*   **User Interaction:** Users click on a "Card" representing a circuit to navigate to its simulation workspace.
*   **Functional Behavior:** Filters the dynamically built `circuitList` registry by category and renders grid items.
*   **UI Elements Involved:** CSS Grid layout, Shadcn Cards, Typography headers.
*   **Data Flow:** Dynamic Registry (`import.meta.glob`) -> Category Filter -> UI Render.

### Circuit Workspace (CircuitLab)
*   **Description:** The main application layout where simulation occurs. It features a top navigation bar and a configurable layout area below.
*   **User Interaction:** Users can toggle sidebars, switch between layout modes, select different circuits from a searchable Command menu (`CircuitSelector`), trigger advanced analysis, toggle Focus Mode, or share the simulation state.
*   **Functional Behavior:** Manages the high-level state of the active circuit, utilizing the `useCircuitSolver` hook to coordinate inputs, dispatch WebWorker calls, and manage outputs.
*   **UI Elements Involved:** Top Bar, LeftPane (Controls), CenterPane (Schematic/Derivation), RightPane (Graphs), ResizablePanels, Tabs.
*   **Data Flow:** URL Route -> Circuit Initialization -> State Management (params/options) -> WebWorker Solver Execution -> UI Distribution.

### Parameter Control Panel
*   **Description:** The interface for users to manipulate the physical properties of the simulated circuit.
*   **User Interaction:**
    *   **Sliders:** Drag to change values linearly within a defined min/max range. Min and Max limits are explicitly displayed to the left and right of the selection bar.
    *   **Numeric Inputs:** Type exact values. Input commits on blurring the field or pressing the `Enter` key, effectively clamping invalid inputs to allowed parameter boundaries.
    *   **Toggle Switches:** Enable or disable optional components (e.g., bypass capacitors).
    *   **E-Series Toggle:** A switch enabling snapping values to standard E-Series constraints.
    *   **Parameter Insights:** Clicking the label opens a conceptual insight modal explaining parameter effects.
*   **Functional Behavior:** Updates the `params` or `options` state in the `useCircuitSolver` hook.
*   **UI Elements Involved:** Custom `ParameterInput` components wrapping Shadcn `Slider`, `Input`, `Switch`, and `Label` grouped in a compact layout within a `ScrollArea`.

### Mathematical Derivation Pane
*   **Description:** Displays the step-by-step mathematical logic used to arrive at the circuit's operating points.
*   **User Interaction:** Scroll to read. Features tight vertical spacing and explanations that are strictly visible by default.
*   **Functional Behavior:** Renders LaTeX strings generated by the solver. It supports highlighting specific substituted numerical values to trace origins. It employs `katex.renderToString` securely via `dangerouslySetInnerHTML`.
*   **UI Elements Involved:** `RenderLatex` component, wrapped with mobile-friendly overflow constraints (`max-w-full overflow-x-auto`).

### Graphing Engine (PlotPane)
*   **Description:** Renders engineering charts based on the calculated data sets.
*   **User Interaction:**
    *   Hover over data points to see tooltips (native Plotly feature).
    *   Click the "Maximize" icon to open the plot in a large, detailed Dialog modal.
    *   **Oscilloscope Mode:** Within the Transient plot modal, users can activate a mode featuring physical-hardware-like controls (Time/Div, Volts/Div) for interactive signal inspection.
*   **Functional Behavior:** Takes raw arrays of data points and maps them to Plotly traces. Utilizes `useDeferredValue` to prevent chart rendering from stalling the UI thread.
*   **UI Elements Involved:** `react-plotly.js` wrappers (dynamically imported via `React.lazy`), `Dialog` modals, custom `Select` controls for Oscilloscope adjustments.

### Interactive Schematic Viewer
*   **Description:** A visual canvas rendering the specific topology of the circuit.
*   **User Interaction:** Users can view how components are connected; values on the schematic update dynamically as the user modifies the parameters in the control panel.
*   **Functional Behavior:** Employs `@xyflow/react` to build nodes and edges representing electrical components. Uses vertical layout orientations on custom nodes rather than CSS transforms to maintain correct edge routing.
*   **UI Elements Involved:** Custom React Flow nodes (e.g., `ResistorNode`, `CapacitorNode`), Edges using strict `sourceHandle` and `targetHandle` logic.

### Advanced Analysis Modal (Sweep & Monte Carlo)
*   **Description:** A tool to analyze how a circuit metric changes across parameter ranges or tolerance variances.
*   **User Interaction:**
    *   Click "Advanced Analysis" from the Top Bar.
    *   **Sweep Analysis:** Select a parameter, define start/stop values and points, and plot the resulting characteristic curve.
    *   **Tolerance (Monte Carlo):** Configure a base parameter, assign a tolerance percentage (e.g., 5%), and run 100-500 iterations to generate a statistical histogram distribution.
*   **Functional Behavior:** Iteratively executes the solver and collects metrics. Includes fail-safes for non-varying distributions to prevent broken charts.
*   **UI Elements Involved:** `Dialog`, `Tabs`, `Select`, `Input`, Plotly charts.

### Share State
*   **Description:** Allows users to generate a link containing their exact parameter configurations.
*   **User Interaction:** Click the "Share" button.
*   **Functional Behavior:** Serializes the current `circuitId`, `params`, and `options` into a JSON string, base64 encodes it, appends it as a `?state=` query parameter to the current URL, and copies it to the clipboard.
*   **UI Elements Involved:** Button, Toast notification (`use-toast`).

---

## 4. UI / Layout Features

### Desktop Sidebar System
*   **Resizable Columns:** Uses `react-resizable-panels` to present a 3-column workflow (LeftPane, CenterPane, RightPane) where users can drag the handles to adjust proportional widths.
*   **Expand/Collapse:** Sidebars can be hidden entirely to maximize the central workspace.

### Focus Mode
*   **Description:** An optimized layout state tailored for distraction-free analysis.
*   **Behavior:** Completely hides the Left Control Panel, removes the diagram from the derivation view, and stacks the Interactive Schematic directly above the graphs within the main workspace, ensuring seamless vertical scrolling without conflicting window panes.

### Responsive Mobile Behavior
*   **Tabbed Layout:** On mobile, the multi-pane interface collapses into a strictly tabbed view (`Tabs` component with horizontally scrollable `TabsList` via `overflow-x-auto`).
*   **Structure:** Content is housed within `absolute inset-0` containers for rigorous `100dvh` consistency without overflow cutoff, keeping the navigation strictly within 'Parameters', 'Graphs', 'Derivations', 'Circuit', and 'Guide' tabs. Floating drawers or Vaul components are explicitly avoided for primary content to maintain structural integrity.

---

## 5. Circuit System Features

### Dynamic Circuit Registry
*   Circuits are automatically discovered and registered using Vite's `import.meta.glob` within `src/circuits/index.ts`.
*   Adding a new circuit only requires creating a `CircuitTemplate` and `SolverFn` in the `src/circuits/` directory; the dashboard and selector menus adapt automatically.

### Asynchronous Calculation Pipeline
1.  **Input:** User alters a parameter via the `ControlPanel`.
2.  **State Update:** `useCircuitSolver` updates the `params` object.
3.  **WebWorker Dispatch:** A calculation request is serialized and sent to an asynchronous WebWorker (`src/workers/solver.worker.ts`).
4.  **Math Processing:** The `SolverFn` calculates intermediate values, arrays, and constructs KaTeX strings strictly within the worker thread.
5.  **Output Reception:** The worker returns the `SolverOutput` back to the main thread.
6.  **Deferred Render:** React receives the output; chart data uses `useDeferredValue` while the DOM receives immediate lightweight updates (KaTeX derivations and numerical readouts).

### Schema & Standardization
Every circuit adheres strictly to TypeScript interfaces:
*   `CircuitTemplate`: Defines metadata, layout, parameter bounds, component properties, and insight rules.
*   `SolverFn`: The mathematical core taking parameters and generating outputs.
*   `SolverOutput`: A rigorous return object containing derivation arrays, graph points, and operating metrics.

---

## 6. Technical Implementation Notes

*   **Technology Stack:** React 18, Vite, TypeScript, Tailwind CSS, Shadcn UI.
*   **Routing & State:** `react-router-dom` handles view transitions. State caching heavily utilizes `@tanstack/react-query`.
*   **Styling:** Custom "Aerospace" dark theme utilizing specific accents (Cyan for signals, Amber for warnings, Soft Green for valid states) and strict component wrappers (e.g., `AppCard`) for uniform aesthetics (10-12px rounded corners, subtle elevations).
*   **Typography:** 'Inter' or 'IBM Plex' for UI; 'JetBrains Mono' for equations, numbers, and inputs.
*   **Deployment:** Configured for GitHub Pages deployment using a custom domain (`base: "/"` in `vite.config.ts`). Node utility scripts explicitly use `.cjs` extensions as the main package defines `"type": "module"`.

---

## 7. Limitations & Known Gaps

*   **Hardcoded Equations:** The simulator does not utilize a general-purpose nodal analysis engine (like SPICE). It relies on hardcoded, idealized equations within the Solver functions. Consequently, users cannot wire arbitrary components to create custom circuits from scratch; interaction is confined to pre-defined, rigorously modeled templates.