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
The core concept is "Unidirectional Data Flow for Circuit State." A defined circuit model (Template + Solver) takes user-defined component values (Parameters), processes them through hardcoded mathematical formulas (Engine), and outputs multiple artifacts: DC bias points, small-signal models, step-by-step symbolic/numeric math derivations (KaTeX), and dataset arrays for plotting (Plotly).

---

## 2. Feature Inventory

### Major Product Features
*   **Circuit Simulation Engine:** Real-time calculation of circuit parameters based on user inputs.
*   **Mathematical Derivations:** Step-by-step rendering of the math used to solve the circuit.
*   **Interactive Graphing:** Dynamic charts for frequency response, component characteristics, and transients.
*   **Sweep Analysis:** Ability to sweep a parameter over a range and plot the resulting gain/performance.
*   **State Sharing:** Generating a sharable URL that encodes the current circuit parameters.

### Sub-features & UI Components
*   **Home Dashboard:** Grid layout of available circuits categorized by type (e.g., DC Biasing, Amplifiers).
*   **Circuit Workspace (Lab View):** A responsive, multi-pane or tabbed layout for interacting with a specific circuit.
*   **Parameter Controls:** Sliders, numeric inputs, and toggle switches for adjusting component values (Resistance, Voltage, Beta).
*   **Configuration Guide:** Collapsible, context-specific markdown explanations for the active circuit.
*   **Interactive Schematic Placeholder:** A React-Flow based canvas intended to show the circuit topology dynamically.
*   **Results Summary Panel:** Compact numeric readouts for DC Bias and Small Signal results.
*   **Expandable Plots:** Modal overlays to view Plotly graphs in a large, full-screen view.

### Interactions & Data Handling
*   **Real-time updates:** Sliding a parameter control instantly recalculates the entire solver and re-renders plots and derivations.
*   **Tabbed/Column Layout Toggle:** Users can switch between a standard 3-column view and a single-column tabbed view (forced on mobile).
*   **Panel Collapsing:** Left and right sidebars can be hidden to focus on the derivation and schematic.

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
*   **Functional Behavior:** Filters the hardcoded `circuitList` registry by category and renders grid items.
*   **UI Elements Involved:** CSS Grid layout, Shadcn Cards, Typography headers.
*   **Data Flow:** Static Registry -> Category Filter -> UI Render.

### Circuit Workspace (CircuitLab)
*   **Description:** The main application layout where simulation occurs. It features a top navigation bar and a configurable layout area below.
*   **User Interaction:** Users can toggle sidebars, switch between column/tab modes, select different circuits from a dropdown, and trigger sharing or sweep analysis.
*   **Functional Behavior:** Manages the high-level state of the active circuit, utilizing the `useCircuitSolver` hook to coordinate inputs and outputs.
*   **UI Elements Involved:** Top Bar, LeftPane (Controls), CenterPane (Schematic/Derivation), RightPane (Graphs).
*   **Data Flow:** URL Route -> Circuit Initialization -> State Management (params/options) -> Solver Execution -> Pane Distribution.

### Parameter Control Panel
*   **Description:** The interface for users to manipulate the physical properties of the simulated circuit.
*   **User Interaction:**
    *   **Sliders:** Drag to change values linearly within a defined min/max range.
    *   **Numeric Inputs:** Type exact values. Input commits on blurring the field or pressing the `Enter` key, effectively clamping invalid inputs to allowed parameter boundaries.
    *   **Toggle Switches:** Enable or disable optional components (e.g., bypass capacitors).
*   **Functional Behavior:** Updates the `params` or `options` state in the `useCircuitSolver` hook. The UI highlights the most recently changed parameter.
*   **UI Elements Involved:** `Slider`, `Input`, `Switch`, `Label` components grouped in a `ScrollArea`.
*   **Data Flow:** User Input -> `updateParam`/`toggleOption` -> State Update -> Re-trigger Solver -> UI Render.

### Mathematical Derivation Pane
*   **Description:** Displays the step-by-step mathematical logic used to arrive at the circuit's operating points.
*   **User Interaction:** Scroll to read.
*   **Functional Behavior:** Renders LaTeX strings provided by the solver. It supports highlighting specific substituted numerical values to help users track where variables came from.
*   **UI Elements Involved:** `RenderLatex` component wrapping the `katex` library.
*   **Data Flow:** SolverOutput (`derivation` array) -> Mapping to `RenderLatex` components -> DOM injection via KaTeX.

### Graphing Engine (PlotPane)
*   **Description:** Renders engineering charts based on the calculated data sets.
*   **User Interaction:**
    *   Hover over data points to see tooltips (native Plotly feature).
    *   Click the "Maximize" icon in the top right of any plot to open it in a large modal.
*   **Functional Behavior:** Takes raw arrays of data points (FrequencyPoint, IcVcePoint, TransientPoint) and maps them to specific Plotly trace configurations. Components are dynamically loaded to reduce initial bundle size.
*   **UI Elements Involved:** `react-plotly.js` component wrappers, `Dialog` for expanded views.
*   **Data Flow:** SolverOutput (data arrays) -> Plotly trace configuration -> Plotly render engine.

### Advanced Analysis Modal (Sweep & Monte Carlo)
*   **Description:** A tool to analyze how a specific circuit metric (e.g., Gain) changes as a single parameter is swept across a range of values or component values undergo tolerance variance.
*   **User Interaction:**
    *   Click "Advanced" to open the analysis modal.
    *   Switch between "Sweep Analysis" and "Tolerance (Monte Carlo)" tabs.
    *   Select any circuit parameter (including components or intrinsic properties like Beta), ranges, and iterations, then click Run.
*   **Functional Behavior:** Iteratively executes the solver and collects metrics to build either a line curve (Sweep) or a histogram distribution (Monte Carlo). It includes fail-safes for non-varying distributions (displays a zero-variance warning instead of rendering broken histograms) and handles errors elegantly with fallbacks.
*   **UI Elements Involved:** `Dialog`, `Tabs`, `Select`, `Input`, Plotly charts.
*   **Data Flow:** User configures advanced analysis -> Loop executes Solver N times -> Aggregate results -> Render Plotly curve/histogram.

### Share State
*   **Description:** Allows users to generate a link containing their exact parameter configurations.
*   **User Interaction:** Click the "Share" button in the top bar.
*   **Functional Behavior:** Serializes the current `circuitId`, `params`, and `options` into a JSON string, base64 encodes it, appends it as a `?state=` query parameter to the current URL, and copies it to the clipboard.
*   **UI Elements Involved:** Button, Toast notification.
*   **Data Flow:** Current State -> JSON Stringify -> Base64 Encode -> Clipboard & Toast.

---

## 4. UI / Layout Features

### Sidebar Systems
*   **Desktop Layout:** Uses a 3-column resizable layout (`ResizablePanelGroup`) for `LeftPane`, `CenterPane`, `RightPane`.
*   **Expand/Collapse Behaviors:** The Left (Controls) and Right (Graphs) panes can be collapsed via toggle buttons in the top bar, allowing the Center pane to expand. Panels can also be dragged to adjust their width.

### Responsive/Mobile Behavior
*   **Tabbed Mode:** On mobile devices (detected via `useIsMobile`), or when manually toggled on desktop, the 3-column layout is replaced by a Tabbed interface (`Tabs` component).
*   **Tab Content:** Users switch between "Controls", "Derivations", "Plots", and "Guide" tabs.
*   **Viewport Sizing:** Uses `absolute inset-0` within tabs to ensure scrollable content fits within the screen height without pushing the main layout out of bounds.

### Results & Guide Drawers
*   **Results Summary:** An expandable drawer (`Collapsible`) pinned to the bottom of the Left Pane to show quick numeric outputs without needing to look at the full derivation. Conditionally renders content for DC and AC bias depending on analysis flags or presence of populated metrics (e.g., frequency response results for filters).
*   **Configuration Guide:** An expandable accordion at the top of the Left Pane showing Markdown-based context about the circuit.

---

## 5. Circuit System Features

### Circuit Registry & Listing
*   Circuits are dynamically registered using Vite's `import.meta.glob` in `src/circuits/index.ts`.
*   The system iterates over these discovered modules to build the Home Dashboard and the Circuit Selector dropdown in the top bar.

### Calculation Pipeline
1.  **Input:** User alters a parameter via the Control Panel.
2.  **State Update:** The `useCircuitSolver` hook updates the `params` object.
3.  **Solver Execution:** The hook dispatches a calculation request to an asynchronous WebWorker (`solver.worker.ts`).
4.  **Math Processing:** The `SolverFn` calculates intermediate values, generates plot datasets (iterating through loops for arrays), and constructs KaTeX derivation strings.
5.  **Output:** Returns a comprehensive `SolverOutput` object.
6.  **Re-render:** React passes the new `SolverOutput` to the layout panes. `useDeferredValue` is used on chart datasets to prevent render blocking.

### Schema & Standardization
Every circuit adheres to strict TypeScript interfaces:
*   `CircuitTemplate`: Defines the metadata, categories, and interactive components.
*   `SolverFn`: The function signature required to process inputs.
*   `SolverOutput`: The standardized return object format ensuring the UI knows exactly how to render the results.

---

## 6. Technical Implementation Notes

*   **Key Components:**
    *   `src/components/CircuitLab.tsx`: The heart of the UI routing and layout.
    *   `src/hooks/useCircuitSolver.ts`: The bridge between React state and the pure math solver functions.
    *   `src/components/PlotPane.tsx`: The data visualization wrapper.
    *   `src/components/DerivationPane.tsx`: The KaTeX renderer.
*   **Routing:** Uses `react-router-dom`. The main simulation route is `/circuit/:circuitId`. A change in `circuitId` unmounts and remounts the `CircuitLab` component using a `key` prop to reset state cleanly.
*   **Styling:** Tailwind CSS integrated with Shadcn UI components. Custom color themes are defined in CSS variables (`index.css`) creating the dark "Aerospace" theme.
*   **State Management:** Currently relies on React Context/Props drilled down from `CircuitLab`.
*   **Performance Mitigation:** `react-plotly.js` is lazy-loaded using `React.lazy` and `Suspense` to avoid blocking the main bundle parsing.

---

## 7. Limitations

*   **Hardcoded Equations:** The simulator does not use a nodal analysis engine (like SPICE). Every circuit relies on hardcoded, idealized equations. This means users cannot "build" custom circuits by wiring arbitrary components together; they can only interact with pre-defined templates.

---

## 8. Known Gaps

*   None currently identified outside of the core SPICE engine limitation.

---

## 9. Potential Improvements

### UI Improvements
*   **Picture-in-Picture Plots:** On mobile, allow a small chart to float above the controls tab so users can see immediate visual feedback while dragging a slider.