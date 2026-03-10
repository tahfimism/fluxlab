/**
 * BJT Fixed Bias Circuit
 * Purely DC bias derivation.
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const bjtFixedBiasTemplate: CircuitTemplate = {
  circuit_id: 'bjt_fixed_bias',
  name: 'BJT Fixed Bias',
  category: 'dc_biasing',
  description: 'A basic fixed-base bias circuit using VCC and RB.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 10 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false },
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtFixedBiasSolver: SolverFn = (params) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3;
  const RC = params.RC * 1e3;
  const beta = params.beta;
  const VBE = 0.7;

  // DC Bias
  const Ib = (VCC - VBE) / RB;
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Vce = VCC - Ic * RC;

  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k}`,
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
      latex: 'V_{CE} = V_{CC} - I_C R_C',
      substituted: `V_{CE} = ${VCC} - ${fmt(Ic * 1e3)}\\text{m} \\cdot ${params.RC}\\text{k}`,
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