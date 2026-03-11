# Future Features and Limitations

This document outlines the current limitations of the FluxLab application, highlights known gaps in the existing implementation, and provides a roadmap for future features and potential improvements.

---

## 1. Limitations

The following limitations exist in the current architecture and implementation of FluxLab:

*   **Synchronous Math Execution:** The most significant architectural constraint. The `SolverFn` runs on the main UI thread via `useMemo`. As slider values change rapidly, complex calculations (especially those generating 1000s of plot points) cause the UI thread to block, resulting in slider lag.
*   **Static "Schematic" View:** The `InteractiveSchematic` component is currently a placeholder. It uses `react-flow` to draw basic boxes representing parameters, not standard electrical symbols in a correct topology.
*   **Hardcoded Equations:** The simulator does not use a nodal analysis engine (like SPICE). Every circuit relies on hardcoded, idealized equations. This means users cannot "build" custom circuits by wiring arbitrary components together; they can only interact with pre-defined templates.
*   **Component Mounting for KaTeX:** The `RenderLatex` component uses direct DOM manipulation inside a `useEffect`. While fast, it bypasses React's diffing engine and can lead to memory leaks or rendering errors if components unmount rapidly during a calculation frame.
*   **Layout Squashing:** The Right Pane (Graphs) has a fixed minimum width constraint. On narrow desktop screens (e.g., 1024px), having all three panes open can squash the center pane, making derivations difficult to read.
*   **Missing URL State Hydration:** While the "Share" button creates a URL with base64 encoded state, the application logic to read `?state=` on initial load and hydrate the parameter sliders is missing.

---

## 2. Known Gaps

The following features have partial implementations or are planned but currently incomplete:

*   **Interactive Schematic:**
    *   *What exists:* A bounding box with a placeholder React-Flow grid showing parameter names.
    *   *What is missing:* Real SVG rendering of electronic symbols (resistors, BJTs, voltage sources) wired together correctly, with data binding to highlight active components.
*   **State URL Hydration:**
    *   *What exists:* The export string generator (the "Share" button).
    *   *What is missing:* The import logic in `useCircuitSolver` or `App.tsx` to parse the URL and set initial state.
*   **Sweep Analysis Generalization:**
    *   *What exists:* The Sweep Analysis Modal UI and basic loop logic in the solver hook.
    *   *What is missing:* The `runSweep` function currently hardcodes `gain_db` extraction (`r.small_signal.Av_midband`). It needs to be generalized so the user can select *which* output metric they want to track on the Y-axis.

---

## 3. Future Features & Potential Improvements

The following improvements are proposed to enhance the user experience, performance, and functionality of the platform:

### UI Improvements
*   **Resizable Panels:** Replace the fixed-width sidebar toggle system with a library like `react-resizable-panels` to let users customize the workspace ratio.
*   **Accessible Typography:** Increase base font sizes, especially in the Config Guides and Derivations, to improve readability on smaller screens.
*   **Picture-in-Picture Plots:** On mobile, allow a small chart to float above the controls tab so users can see immediate visual feedback while dragging a slider.
*   **Standard E-Series Values:** Add a toggle to force sliders to "snap" to commercially available component values (e.g., E12, E24 series) rather than arbitrary floating-point numbers.

### Performance Improvements
*   **WebWorker Integration:** Offload the `SolverFn` execution to a WebWorker. This will completely unblock the UI thread, ensuring smooth 60fps slider interactions regardless of calculation complexity.
*   **Debounced Rendering:** Implement `useDeferredValue` for the chart dataset props to prevent React from trying to re-render the heavy SVG/Canvas Plotly charts on every single slider tick.

### Feature Expansions
*   **Interactive Oscilloscope:** Upgrade the Transient Plot to act like a real oscilloscope with trigger levels, timebase knobs, and interactive cursors to read exact values off the traces.
*   **Tolerance Analysis (Monte Carlo):** Allow users to set component tolerances (e.g., 5%) and run simulations multiple times to generate a probability envelope on the graphs, showing worst-case performance.
*   **Cross-Probing:** Implement a feature where hovering over a variable in the KaTeX derivation highlights the corresponding physical component on the Schematic and the relevant data series on the Plots.

### Developer Tooling
*   **Dynamic Circuit Registration:** Refactor `src/circuits/index.ts` to use Vite's `import.meta.glob` to automatically discover and register new circuit files, eliminating the need to manually update the registry.