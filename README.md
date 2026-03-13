# FluxLab

FluxLab is a modern, interactive web-based electronic circuit simulator designed primarily for educational purposes. It bridges the gap between static textbook circuit diagrams and complex SPICE simulators by providing real-time, step-by-step mathematical feedback, interactive graphing, and visual analysis tools.

Built with React, Vite, TypeScript, Shadcn UI, and Tailwind CSS, FluxLab leverages a high-performance architecture to ensure a smooth, responsive user experience even during heavy calculations.

---

## 🚀 Key Features

*   **Real-Time Circuit Simulation Engine:** Adjust component values (resistance, voltage, beta, etc.) using interactive sliders or inputs and instantly see the recalculated mathematical derivations, operating points, and generated graphs.
*   **WebWorker Computation Engine:** Heavy mathematical calculations, frequency responses, and transient arrays are offloaded to an asynchronous WebWorker (`solver.worker.ts`), ensuring the main UI thread remains unblocked and slider interactions stay buttery smooth at 60 FPS.
*   **Interactive Schematic Viewer:** Visually understand circuit topology with a dynamic React-Flow based canvas. Component values update visually on the diagram as you tweak them.
*   **Mathematical Derivations:** Step-by-step rendering of the math used to solve the circuit using KaTeX, helping users build intuition for how component choices affect circuit behavior.
*   **Interactive Graphing (Plotly.js):** Dynamic, highly responsive charts for frequency response (Bode plots), device characteristics (Ic-Vce curves), and transient responses. Features include picture-in-picture views and expandable modals for detailed analysis.
*   **Oscilloscope Mode:** A gamified, interactive tool within the Transient Response plot that mimics a physical oscilloscope with adjustable Time/Div and Volts/Div controls.
*   **Advanced Analysis Tools:**
    *   **Sweep Analysis:** Sweep a specific parameter over a range and plot the resulting gain or performance metrics as a continuous curve.
    *   **Monte Carlo & Tolerance Analysis:** Run hundreds of iterations using Gaussian distributions for component tolerances (e.g., 5% resistors) to visualize worst-case scenarios and probability regions.
*   **Standard E-Series Value Snapping:** Toggle an option to snap slider values to commercially available standard component values (E12, E24, E96 series), teaching real-world design constraints.
*   **Shareable Simulation State:** Generate a URL containing your exact parameter configurations to easily share your specific circuit state with educators or peers.
*   **Dynamic UI Layouts:**
    *   **Desktop:** A flexible, resizable 3-pane layout (Controls, Derivation/Schematic, Graphs) built with `react-resizable-panels`.
    *   **Focus Mode:** Hides the left control panel and optimally arranges the Interactive Schematic and Graphs for a distraction-free analysis view.
    *   **Mobile:** A strictly tab-based layout that prioritizes readability and ease of use on smaller screens without sacrificing functionality.

---

## 🏗️ Architecture Overview

FluxLab is built with a strong emphasis on performance, modularity, and maintainability.

*   **Unidirectional Data Flow:** A defined circuit model (Template + Solver) takes user inputs, processes them through an offloaded math engine, and outputs DC bias points, small-signal models, derivation strings, and plotting datasets.
*   **Dynamic Circuit Registry:** New circuits are easily added by defining a `CircuitTemplate` and `SolverFn` in `src/circuits/`. These are automatically discovered and registered using Vite's `import.meta.glob`, removing the need for hardcoded registries.
*   **Asynchronous Math Execution:** The `useCircuitSolver` hook dispatches computation requests to a WebWorker using a request/response pattern.
*   **Deferred Rendering:** To prevent UI stutters from complex Plotly charts, React's `useDeferredValue` is used for chart datasets before they are passed to the rendering component.
*   **Component Modularity:** UI is constructed using reusable Shadcn components wrapped in custom containers (e.g., `AppCard`, `MetricCard`, `ParameterInput`) to enforce a consistent dark "Aerospace" design system.

---

## 📚 Adding New Circuits

FluxLab's architecture makes it simple to extend the platform with new circuit models. Developers can follow a comprehensive guide located in `CIRCUIT_DEVELOPMENT_GUIDE.md` for structuring, processing, and integrating new components.

*   Define a `CircuitTemplate` detailing metadata, parameters, and analysis options.
*   Write a pure `SolverFn` that takes parameters and returns a standardized `SolverOutput`.
*   Place the file in `src/circuits/` to automatically register the new circuit.
