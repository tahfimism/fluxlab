/**
 * BJT Emitter Feedback Bias Circuit
 * Purely DC bias derivation.
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const bjtEmitterFeedbackBiasTemplate: CircuitTemplate = {
  circuit_id: 'bjt_emitter_feedback_bias',
  name: 'BJT Emitter Feedback Bias',
  category: 'dc_biasing',
  description: 'Fixed-base bias with emitter resistor for negative feedback.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 10 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1, min: 0.1, max: 50, step: 0.1 },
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
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtEmitterFeedbackBiasSolver: SolverFn = (params) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3;
  const RC = params.RC * 1e3;
  const RE = params.RE * 1e3;
  const beta = params.beta;
  const VBE = 0.7;

  // DC Bias
  const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Ve = Ie * RE;
  const Vce = VCC - Ic * RC - Ie * RE;

  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B + (\\beta + 1) R_E}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k + (${beta} + 1) ${params.RE}k}`,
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
      latex: 'V_{CE} = V_{CC} - I_C R_C - I_E R_E',
      substituted: `V_{CE} = ${VCC} - ${fmt(Ic * 1e3)}\\text{m} \\cdot ${params.RC}\\text{k} - ${fmt(Ie * 1e3)}\\text{m} \\cdot ${params.RE}\\text{k}`,
      result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
    },
  ];

  return {
    dc_bias: { Ib: fmt(Ib * 1e6), Ic: fmt(Ic * 1e3), Ie: fmt(Ie * 1e3), Ve: fmt(Ve), Vce: fmt(Vce) },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
  };
};