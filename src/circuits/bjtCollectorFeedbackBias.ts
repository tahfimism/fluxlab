/**
 * BJT Collector Feedback Bias Circuit
 * Purely DC bias derivation.
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const bjtCollectorFeedbackBiasTemplate: CircuitTemplate = {
  circuit_id: 'bjt_collector_feedback_bias',
  name: 'BJT Collector Feedback Bias',
  category: 'dc_biasing',
  description: 'Base resistor connected to the collector for negative feedback.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 220, min: 10, max: 2000, step: 10 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false },
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCollectorFeedbackBiasSolver: SolverFn = (params) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3;
  const RC = params.RC * 1e3;
  const beta = params.beta;
  const VBE = 0.7;

  // DC Bias
  const Ib = (VCC - VBE) / (RB + beta * RC); // Assuming I_C approx I_E approx beta * I_B
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Vce = VCC - (Ic + Ib) * RC;

  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B + \\beta R_C}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k + ${beta} \\cdot ${params.RC}k}`,
      result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector Current',
      latex: 'I_C = \\beta I_B',
      substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)}`,
      result: `I_C = ${fmt(Ic * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Collector-Emitter Voltage',
      latex: 'V_{CE} = V_{CC} - (I_C + I_B) R_C',
      substituted: `V_{CE} = ${VCC} - (${fmt(Ic * 1e3)}\\text{m} + ${fmt(Ib * 1e6)}\\mu) \\cdot ${params.RC}\\text{k}`,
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