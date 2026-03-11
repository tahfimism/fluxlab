/**
 * Circuit template and solver type definitions.
 * To add a new circuit: create a CircuitTemplate + a solver function matching SolverFn.
 */

export interface ComponentDef {
  id: string;
  type: 'resistor' | 'capacitor' | 'voltage_source' | 'bjt' | 'parameter';
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  optional?: boolean;
  enabled?: boolean;
  description?: string;
}

export interface AnalysisFlags {
  dc_bias: boolean;
  small_signal: boolean;
  frequency_response: boolean;
  custom_plots?: boolean;
}

export interface DerivationStep {
  label: string;
  latex: string;            // symbolic formula with placeholders
  substituted?: string;     // formula with numeric values filled in
  result?: string;          // final numeric result string
  description?: string;     // optional plain-text explanation for this step
}

export interface DCBiasResult {
  Vth?: number;
  Rth?: number;
  Ib?: number;
  Ic?: number;
  Ie?: number;
  Vce?: number;
  Vc?: number;
  Ve?: number;
  [key: string]: number | undefined;
}

export interface SmallSignalResult {
  gm?: number;
  r_pi?: number;
  Av_midband?: number;
  Ai?: number;
  Zin?: number;
  Zout?: number;
  [key: string]: number | undefined;
}

export interface FrequencyPoint {
  frequency: number;
  magnitude_db: number;
  phase_deg: number;
}

export interface IcVcePoint {
  Vce: number;
  Ic: number;
  Ib: number;
}

export interface TransientPoint {
  time: number;
  v_in: number;
  v_out: number;
}

export interface XYPoint {
  x: number;
  y: number;
}

export interface XYPlotData {
  name: string;
  points: XYPoint[];
}

export interface XYPlot {
  id: string;
  title: string;
  xLabel: string;
  yLabel: string;
  data: XYPlotData[];
}

export interface SolverOutput {
  dc_bias: DCBiasResult;
  small_signal: SmallSignalResult;
  frequency_response: FrequencyPoint[];
  ic_vce_curves: IcVcePoint[][];
  transient: TransientPoint[];
  xy_plots?: XYPlot[];
  derivation: DerivationStep[];
  operating_point?: { Vce: number; Ic: number };
}

export interface SweepResult {
  parameter: string;
  metric: string;
  values: number[];
  results: { value: number; metric_value?: number }[];
}

export interface MonteCarloResult {
  metric: string;
  tolerance: number;
  iterations: number;
  results: { iteration: number; metric_value?: number }[];
}

export interface ConfigSection {
  title: string;
  content: string; // LaTeX or plain text
}

export interface InsightRule {
  paramId: string;
  direction: 'increase' | 'decrease';
  messages: string[];
}

export interface CircuitTemplate {
  circuit_id: string;
  name: string;
  category: string;
  description: string;
  components: ComponentDef[];
  analysis: AnalysisFlags;
  configExplanation?: ConfigSection[];
  insights?: InsightRule[];
}

/** Solver function type — each circuit provides one */
export type SolverFn = (
  params: Record<string, number>,
  options: Record<string, boolean>
) => SolverOutput;

/** Sweep solver type */
export type SweepFn = (
  params: Record<string, number>,
  options: Record<string, boolean>,
  sweepParam: string,
  min: number,
  max: number,
  steps: number
) => SweepResult;
