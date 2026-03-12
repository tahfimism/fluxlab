/**
 * BJT Fixed-Bias Configuration (DC)
 * Chapter 4: DC Biasing
 */
import { CircuitTemplate, SolverFn, DerivationStep } from '@/types/circuit';

export const bjtFixedBiasDcTemplate: CircuitTemplate = {
  circuit_id: 'bjt_fixed_bias_dc',
  name: 'Fixed-Bias Configuration (DC)',
  category: 'dc_biasing',
  description: 'The simplest BJT dc bias configuration, highly sensitive to beta variations.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 240, min: 10, max: 2000, step: 1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 20, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 50, min: 10, max: 300, step: 1 },
    { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
  configExplanation: [
    {
      title: 'Configuration Description',
      content: 'The fixed-bias circuit is the simplest transistor dc bias configuration. The base resistor R_B and collector resistor R_C are connected directly to the dc supply V_CC. For the dc analysis, the network is isolated from ac levels by replacing input and output capacitors with open-circuit equivalents.',
    },
    {
      title: 'Notes and Considerations',
      content: 'This circuit is highly sensitive to variations in β. If β changes due to temperature variations or transistor replacement, the Q-point will shift drastically. The magnitude of I_C is not a function of the resistance R_C.',
    },
  ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'VBE', direction: 'increase', messages: ["Models a higher forward voltage drop for the base-emitter junction.","Decreases the available voltage across the base resistor, reducing base current (Ib).","Shifts the Q-point slightly towards cutoff."] },
    { paramId: 'VBE', direction: 'decrease', messages: ["Models a lower forward voltage drop for the base-emitter junction (e.g. at higher temperatures).","Increases the available voltage across the base resistor, increasing base current (Ib).","Shifts the Q-point slightly towards saturation."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtFixedBiasDcSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3; // kΩ → Ω
  const RC = params.RC * 1e3;
  const beta = params.beta;
  const VBE = params.VBE;

  // === DC BIAS ===
  const Ib = (VCC - VBE) / RB;
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Vce = VCC - Ic * RC;

  const ICsat = VCC / RC; // Saturation current when VCE = 0V
  const VCEcutoff = VCC;  // Cutoff voltage when IC = 0A

  // === DERIVATION STEPS ===
  const derivation: DerivationStep[] = [
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_B}',
      substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RB}k}`,
      result: `I_B = ${fmtE(Ib)} \\text{ A} = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector Current',
      latex: 'I_C = \\beta \\cdot I_B',
      substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)}`,
      result: `I_C = ${fmtE(Ic)} \\text{ A} = ${fmt(Ic * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Collector-Emitter Voltage',
      latex: 'V_{CE} = V_{CC} - I_C R_C',
      substituted: `V_{CE} = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)}`,
      result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
    },
    {
      label: 'Saturation Current',
      latex: 'I_{C(sat)} = \\frac{V_{CC}}{R_C}',
      substituted: `I_{C(sat)} = \\frac{${VCC}}{${params.RC}k}`,
      result: `I_{C(sat)} = ${fmt(ICsat * 1e3)} \\text{ mA}`,
    },
  ];

  return {
    dc_bias: {
      Ib: fmt(Ib * 1e6),
      Ic: fmt(Ic * 1e3),
      Ie: fmt(Ie * 1e3),
      Vce: fmt(Vce),
      Vc: fmt(Vce),
      Ve: 0,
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
