/**
 * BJT Voltage Divider Bias Circuit (Purely DC)
 * Purely DC bias derivation.
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const bjtVoltageDividerBiasTemplate: CircuitTemplate = {
  circuit_id: 'bjt_voltage_divider_bias',
  name: 'BJT Voltage Divider Bias',
  category: 'dc_biasing',
  description: 'Robust biasing using a voltage divider at the base.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'R1', type: 'resistor', label: 'R_1', unit: 'kΩ', value: 47, min: 1, max: 200, step: 1 },
    { id: 'R2', type: 'resistor', label: 'R_2', unit: 'kΩ', value: 10, min: 1, max: 200, step: 1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1, min: 0.1, max: 50, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false },
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'R1', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R1).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R1', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R1).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'R2', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R2).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R2', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R2).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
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

export const bjtVoltageDividerBiasSolver: SolverFn = (params) => {
  const VCC = params.VCC;
  const R1 = params.R1 * 1e3;
  const R2 = params.R2 * 1e3;
  const RC = params.RC * 1e3;
  const RE = params.RE * 1e3;
  const beta = params.beta;
  const VBE = 0.7;

  // DC Bias
  const Vth = VCC * R2 / (R1 + R2);
  const Rth = (R1 * R2) / (R1 + R2);
  const Ib = (Vth - VBE) / (Rth + (beta + 1) * RE);
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Vce = VCC - Ic * RC - Ie * RE;

  const derivation: DerivationStep[] = [
    {
      label: 'Thévenin Voltage',
      latex: 'V_{th} = V_{CC} \\cdot \\frac{R_2}{R_1 + R_2}',
      substituted: `V_{th} = ${VCC} \\cdot \\frac{${params.R2}k}{${params.R1}k + ${params.R2}k}`,
      result: `V_{th} = ${fmt(Vth)} \\text{ V}`,
    },
    {
      label: 'Thévenin Resistance',
      latex: 'R_{th} = \\frac{R_1 \\cdot R_2}{R_1 + R_2}',
      substituted: `R_{th} = \\frac{${params.R1}k \\cdot ${params.R2}k}{${params.R1}k + ${params.R2}k}`,
      result: `R_{th} = ${fmt(Rth)} \\text{ Ω} = ${fmt(Rth / 1e3)} \\text{ kΩ}`,
    },
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{th} - V_{BE}}{R_{th} + (\\beta + 1) R_E}',
      substituted: `I_B = \\frac{${fmt(Vth)} - ${VBE}}{${fmt(Rth)} + (${beta} + 1) \\cdot ${fmt(RE)}}`,
      result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector Current',
      latex: 'I_C = \\beta \\cdot I_B',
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
    dc_bias: { Vth: fmt(Vth), Rth: fmt(Rth), Ib: fmt(Ib * 1e6), Ic: fmt(Ic * 1e3), Ie: fmt(Ie * 1e3), Vce: fmt(Vce) },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
  };
};