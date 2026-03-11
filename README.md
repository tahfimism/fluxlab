# FluxLab Project Audit & Improvement Roadmap

## 1. Project Audit Summary
FluxLab is an interactive circuit simulator built with React, Vite, TypeScript, Shadcn UI, and Tailwind CSS. The app features real-time circuit parameter controls and mathematical derivation visualization using KaTeX and Plotly.js.

While the foundation is strong, the project requires architectural and UI/UX improvements to scale efficiently. Currently, large mathematical computations block the main UI thread, there are UI responsiveness issues on certain layouts, and the state management pattern could be optimized. This document outlines identified issues, UI/UX evaluation, architecture review, and features to implement for a much more scalable application.

---

## 2. Identified Issues (Codebase Review)

### Bugs or Functional Issues
* **Dynamic Import Flash / Unhandled states**
  * *Where:* `src/components/PlotPane.tsx`
  * *Why:* `react-plotly.js` is dynamically imported using `React.lazy`. The `Suspense` fallback is a simple string block, which can cause layout shifts or flickering when plots are loading or recalculating.
  * *Suggested Fix:* Replace the plain text fallback with a skeleton loader (e.g., using Shadcn `<Skeleton>`) matching the chart's exact dimensions.

### UI/UX Problems
* **Mobile layout overflow and tab content sizing**
  * *Where:* `src/components/CircuitLab.tsx`
  * *Why:* The mobile layout relies heavily on `absolute inset-0` for TabsContent, which can sometimes cut off scrollable content on Safari or certain mobile browsers if the parent container doesn't have a strict fixed height calculation `h-[100dvh]`.
  * *Suggested Fix:* Use `100dvh` for the root container and ensure internal ScrollArea components have proper flex-grow attributes.
* **Lack of visual hierarchy in configuration explanations**
  * *Where:* `src/components/ConfigExplanation.tsx`
  * *Why:* Configuration text can be dense, using very small font sizes (`text-[11px]`) and monochromatic styling, making it difficult to read on smaller screens.
  * *Suggested Fix:* Increase the base typography size for readable prose and add more distinct font weights or border accents for section headers.

### Performance Bottlenecks
* **Synchronous main-thread math execution**
  * *Where:* `src/hooks/useCircuitSolver.ts`
  * *Why:* The `useMemo` block calculates complex BJT/circuit math, frequency responses (200 points with complex numbers), and generates huge transient arrays *synchronously* on every slider tick. This will stutter the UI (slider lag).
  * *Suggested Fix:* Offload the solver functions to a WebWorker or debounce the slider inputs so heavy math only runs when the user stops dragging (or use `useDeferredValue`).

### Inconsistent Components or Design Patterns
* **Direct DOM manipulation for KaTeX**
  * *Where:* `src/components/DerivationPane.tsx` (`RenderLatex` component)
  * *Why:* It manually uses `ref.current.textContent` and direct KaTeX rendering inside a `useEffect` instead of a dedicated React-KaTeX wrapper. This skips React's rendering lifecycle and can lead to memory leaks or unhandled errors if the component unmounts during render.
  * *Suggested Fix:* Use a library like `react-katex` or properly sanitize and handle unmounting inside the `useEffect`.

### State Management Problems
* **Heavy prop drilling**
  * *Where:* `src/components/CircuitLab.tsx`
  * *Why:* `template`, `params`, `options`, `lastChanged`, `updateParam`, etc., are passed down manually to `LeftPane`, `CenterPane`, and `RightPane`.
  * *Suggested Fix:* Use React Context (e.g., `CircuitContext`) or a lightweight state manager like Zustand to handle the active circuit state, eliminating the need to pass 8+ props to every layout pane.

### Code Smells or Bad Architecture
* **Hardcoded Circuit Registry**
  * *Where:* `src/circuits/index.ts` and `src/App.tsx`
  * *Why:* Every new circuit requires manual imports and entries in the registry.
  * *Suggested Fix:* Implement dynamic imports or a plugin-based architecture for circuits so that adding a new circuit template automatically registers it without modifying the core registry file.

### Responsiveness or Mobile Layout Issues
* **Right Pane minimum width constraints**
  * *Where:* `src/components/CircuitLab.tsx`
  * *Why:* The RightPane has `min-w-[280px] w-[35%]`. On smaller desktop monitors (e.g., 1024px width), 3 panes open simultaneously can squash the CenterPane (Schematic/Derivation) to an unusable width.
  * *Suggested Fix:* Implement draggable/resizable splitters (using `react-resizable-panels` already in `package.json`) instead of fixed percentage layouts.

---

## 3. UI / UX Evaluation

* **Visual Hierarchy:** The dark "aerospace" theme (`#0A0A0B` background, Kapton Yellow, Red Sky accent) is visually striking but relies heavily on very small fonts (`text-[10px]`, `text-[11px]`). This creates a dashboard feel but hurts accessibility.
* **Layout Consistency:** The 3-column layout is standard for IDEs/Simulators. However, the toggles for left/right panels use generic icons (`PanelLeftClose`) that might not clearly indicate what they hide (Controls vs. Plots) to a new user.
* **Responsiveness:** The app switches to a Tabbed view on mobile (`useTabLayout`). This is a good approach, but switching contexts between "Controls" and "Plots" removes the ability to see real-time chart updates while dragging a slider.
* **Component Spacing and Alignment:** The `ControlPanel.tsx` is dense. Sliders and input boxes are tightly packed.
* **Mobile Usability:** Sliders on touch devices inside scrollable areas can cause accidental page scrolling.

**Suggested Improvements:**
1. **Interactive Splitters:** Utilize the installed `react-resizable-panels` to allow users to adjust pane widths dynamically.
2. **Accessible Typography:** Bump base font sizes up by 1-2px (e.g., `12px` minimum for readable text) and use Tailwind's `text-sm` and `text-base` correctly.
3. **Mobile Picture-in-Picture Charts:** On mobile, allow a mini-chart to stay pinned to the top of the screen while adjusting controls in the tab below.

---

## 4. Architecture & Code Quality

* **Folder Organization:** The folder structure is generally well-organized (`components`, `circuits`, `hooks`, `types`).
* **Component Modularity:** Components like `PlotPane.tsx` are monolithic. It handles 4-5 different types of charts.
* **Reusability of components:** Plotly chart configurations are duplicated multiple times in `PlotPane.tsx`.
* **Separation of concerns:** Math logic is well separated into `src/circuits/*`, but the integration in `useCircuitSolver.ts` bridges UI state and heavy computation too tightly.
* **Scalability of the current architecture:** As more circuits are added, the main bundle size will grow unless circuits are lazy-loaded.

**Suggested Optimizations:**
1. **Lazy Load Circuits:** Dynamically import the solver functions so the initial page load doesn't parse math for 20+ circuits the user isn't viewing.
2. **Zustand for State:** Migrate `useCircuitSolver` logic into a Zustand store.
3. **Plot Component Abstraction:** Create a generic `<BaseChart />` component to handle Plotly configurations and common layout props, then compose `<BodePlot>`, `<TransientPlot>`, etc.

---

## 5. Feature Improvements

* **Feature Name:** WebWorker Computation Engine
  * *What problem it solves:* Slider lag and UI freezing during complex math calculations.
  * *How it improves the product:* 60FPS UI interactions, smooth slider dragging.
  * *Rough implementation idea:* Move `solverFn` executions into a WebWorker. Use `comlink` or standard `postMessage` to send `params` and receive `SolverOutput`.

* **Feature Name:** Interactive Schematic Viewer
  * *What problem it solves:* The current schematic is a static placeholder text box ("Schematic — [Name]").
  * *How it improves the product:* Users can visually understand the circuit topology.
  * *Rough implementation idea:* Integrate a library like `react-flow` or an SVG viewer to render schematic diagrams where component values update visually on the diagram.

* **Feature Name:** Export / Save Simulation State
  * *What problem it solves:* Users cannot share their specific parameter configurations.
  * *How it improves the product:* Allows educators or students to share a URL to a specific circuit state.
  * *Rough implementation idea:* Encode `circuitId` and `params` into a base64 string and append it to the URL query parameters (e.g., `?state=ey...`). Read this on initial load.

* **Feature Name:** Sweep Analysis Dashboard
  * *What problem it solves:* Users can only change one parameter at a time manually.
  * *How it improves the product:* Allows viewing how a specific parameter (like a resistor value) affects the entire frequency response as a 3D surface or multiple curve traces.
  * *Rough implementation idea:* The `runSweep` function exists but isn't wired to the UI. Build a "Sweep Tool" modal that lets users pick a param, start/stop values, and plots the resulting `SweepResult`.

---

## 6. UI Enhancement Ideas

* **New dashboard elements:** Add a 'Favorites' or 'Recently Viewed' section on the `Home.tsx` page.
* **Interactive parameter controls:** Instead of just sliders, allow clicking on a parameter in the "Derivation" math equations to highlight the corresponding slider in the control panel.
* **Improved graphs:** Add interactive cursors/tooltips on Plotly graphs to read exact values at intersections (e.g., Q-point coordinates).
* **Theme Customizer:** A small toggle to switch between the dark "Aerospace" theme and a "Light / Print-friendly" theme for exporting derivations to PDF.

---

## 7. Extended Feature & Capability Roadmap

* **Feature Name:** SPICE WebAssembly Engine Integration
  * *What problem it solves:* The current engine uses hardcoded, idealized equations which limits accuracy and prevents users from building custom, non-predefined circuits.
  * *How it improves the product:* Transitions the app from an "educational demonstrator" to a true "circuit simulator." Users could trust the outputs for real-world PCB design.
  * *Rough implementation idea:* Compile Ngspice to WebAssembly. The frontend would generate a SPICE netlist from the UI, send it to the Wasm worker, and parse the resulting raw data back into Plotly.js charts.

* **Feature Name:** Monte Carlo & Tolerance Analysis
  * *What problem it solves:* Currently, components are treated as perfect values. Real-world resistors have tolerances (e.g., 5%, 1%).
  * *How it improves the product:* Allows engineers to see worst-case scenarios, ensuring a circuit design is robust before manufacturing.
  * *Rough implementation idea:* Add a toggle for "Tolerance Analysis." When enabled, the solver runs 100-500 iterations of the circuit equations using Gaussian distributions for each parameter, plotting the output as a shaded probability region on the graphs instead of a single line.

* **Feature Name:** Interactive Oscilloscope & Signal Generator Tools
  * *What problem it solves:* Transient analysis is currently just a static graph. It doesn't feel like a real lab environment.
  * *How it improves the product:* Creates an engaging, gamified, and highly intuitive learning environment for students transitioning to physical hardware.
  * *Rough implementation idea:* Build UI components that mimic physical hardware dials. Allow users to connect virtual "probes" to different nodes on the schematic viewer (Feature #2) and map them to different channels on an animated, auto-refreshing React chart.

* **Feature Name:** Educational Step-by-Step "Lab Mode"
  * *What problem it solves:* Beginners might be overwhelmed by seeing the final mathematical derivation and all charts at once.
  * *How it improves the product:* Guides students through the learning process, asking them to predict the outcome before showing the graph.
  * *Rough implementation idea:* Add a "Tutorial Mode" wrapper around `CircuitLab.tsx` that masks certain UI panes. It walks the user through steps: "First, set R1 to 10k... Now, what do you expect the DC bias to be?" with simple input validation before revealing the `DerivationPane`.

---

## 8. Next-Generation Features & Advanced UI Details

* **Feature Name:** Standard E-Series Value Snapping (UI Detail)
  * *What problem it solves:* Currently, sliders allow any arbitrary floating-point value (e.g., 4.312kΩ), which doesn't exist in reality.
  * *How it improves the product:* Teaches users to design with commercially available components (E12, E24, E96 series).
  * *Rough implementation idea:* Add a "Snap to E24" toggle in the Control Panel. When engaged, the slider mathematically snaps to the nearest standard resistor/capacitor logarithmic value using a lookup table or formula.

* **Feature Name:** Real-Time Audio Simulation (Browser AudioContext)
  * *What problem it solves:* Users can "see" a frequency response or transient, but they cannot "hear" what a low-pass filter or distortion amplifier does to an actual signal.
  * *How it improves the product:* Highly engaging for audio electronics enthusiasts (e.g., guitar pedal builders).
  * *Rough implementation idea:* Use the Web Audio API. Pipe a `.wav` file or a digital oscillator through a custom `AudioWorkletNode` that runs the mathematical transfer function (or Wasm SPICE output) of the currently selected circuit in real-time, outputting to the user's speakers.

* **Feature Name:** Multi-User Collaboration ("Google Docs for Circuits")
  * *What problem it solves:* Group lab projects or teacher-student tutoring currently requires screen sharing.
  * *How it improves the product:* Allows multiple users to move sliders and view the same transient charts simultaneously.
  * *Rough implementation idea:* Integrate a WebSocket server (using Socket.io or Supabase Realtime). Broadcast parameter changes (`{ circuitId: 'rc_filter', R1: 10k }`) to all connected clients in a "room." Show remote cursors or colored avatars for active participants.

* **Feature Name:** Node Highlighting & Cross-Probing (UI Detail)
  * *What problem it solves:* Disconnect between the math/charts and the physical location in the schematic.
  * *How it improves the product:* Enhances cognitive mapping. If a user hovers over "V_ce" in the derivation pane, it should highlight on the schematic.
  * *Rough implementation idea:* Assign specific IDs or React refs to elements in the schematic SVG and traces in Plotly. Use a central `HoverContext` to pass a highlighted node ID (`hoveredNode: 'collector'`), triggering a glow effect across the Schematic pane, the Derivation pane, and the specific data series in the Plot Pane simultaneously.
