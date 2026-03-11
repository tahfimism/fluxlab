/**
 * BJT Emitter-Bias Configuration (DC)
 * Chapter 4: DC Biasing
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const bjtEmitterBiasDcTemplate: CircuitTemplate = {
  circuit_id: 'bjt_emitter_bias_dc',
  name: 'Emitter-Bias Configuration (DC)',
  category: 'dc_biasing',
  description: 'A dc bias configuration that includes an emitter resistor to improve bias stability.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 20, min: 1, max: 40, step: 0.1 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 430, min: 10, max: 2000, step: 1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2, min: 0.1, max: 20, step: 0.1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1, min: 0.1, max: 10, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 50, min: 10, max: 300, step: 1 },
    { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
  configExplanation: [
    {
      title: 'Configuration Description',
      content: 'The emitter-bias configuration builds upon the fixed-bias circuit by adding a resistor (R_E) to the emitter leg. This provides improved bias stability, meaning the dc bias currents and voltages remain closer to where they were set even if outside conditions change.',
    },
    {
      title: 'Notes and Considerations',
      content: 'This circuit is much more stable than the fixed-bias configuration. If β increases, I_C tries to increase, which increases I_E and the voltage drop across R_E. This higher V_E reduces the voltage available across R_B, lowering I_B and counteracting the initial increase in I_C.',
    },
  ],
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtEmitterBiasDcSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3;
  const RC = params.RC * 1e3;
  const RE = params.RE * 1e3;
  const beta = params.beta;
  const VBE = params.VBE;

  // === DC BIAS ===
  const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
  const Ic = beta * Ib;
  const Ie = (beta + 1) * Ib;

  const Vce = VCC - Ic * RC - Ie * RE;
  const Ve = Ie * RE;
  const Vc = VCC - Ic * RC;
  const Vb = VBE + Ve;

  const ICsat = VCC / (RC + RE);
  const VCEcutoff = VCC;

  // === DERIVATION STEPS ===
  const derivation: DerivationStep[] = [
    {
      label: 'Equivalent Input Resistance',
      latex: 'R_i = (\\beta + 1) R_E',
      substituted: `R_i = (${beta} + 1) \\cdot ${params.RE}k`,
      result: `R_i = ${fmt((beta + 1) * params.RE)} \\text{ kΩ}`,
    },
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B + (\\beta + 1)R_E}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k + (${beta} + 1) \\cdot ${params.RE}k}`,
      result: `I_B = ${fmtE(Ib)} \\text{ A} = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector & Emitter Currents',
      latex: 'I_C = \\beta \\cdot I_B \\quad \\text{and} \\quad I_E = (\\beta + 1) \\cdot I_B',
      substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)} \\quad \\text{and} \\quad I_E = (${beta} + 1) \\cdot ${fmtE(Ib)}`,
      result: `I_C = ${fmt(Ic * 1e3)} \\text{ mA} \\quad I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Collector-Emitter Voltage',
      latex: 'V_{CE} = V_{CC} - I_C R_C - I_E R_E',
      substituted: `V_{CE} = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)} - ${fmtE(Ie)} \\cdot ${fmt(RE)}`,
      result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
    },
    {
      label: 'Terminal Voltages',
      latex: 'V_E = I_E R_E, \\quad V_C = V_{CC} - I_C R_C, \\quad V_B = V_{BE} + V_E',
      substituted: `V_E = ${fmtE(Ie)} \\cdot ${fmt(RE)}, \\quad V_C = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)}`,
      result: `V_E = ${fmt(Ve)}\\text{ V}, \\quad V_C = ${fmt(Vc)}\\text{ V}, \\quad V_B = ${fmt(Vb)}\\text{ V}`,
    },
    {
      label: 'Saturation Current',
      latex: 'I_{C(sat)} = \\frac{V_{CC}}{R_C + R_E}',
      substituted: `I_{C(sat)} = \\frac{${VCC}}{${params.RC}k + ${params.RE}k}`,
      result: `I_{C(sat)} = ${fmt(ICsat * 1e3)} \\text{ mA}`,
    },
  ];

  return {
    dc_bias: {
      Ib: fmt(Ib * 1e6),
      Ic: fmt(Ic * 1e3),
      Ie: fmt(Ie * 1e3),
      Vce: fmt(Vce),
      Vb: fmt(Vb),
      Vc: fmt(Vc),
      Ve: fmt(Ve),
      ICsat: fmt(ICsat * 1e3),
    },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
  };
};