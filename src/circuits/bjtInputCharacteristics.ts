/**
 * BJT Input Characteristics
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtInputCharacteristicsTemplate: CircuitTemplate = {
  circuit_id: 'bjt_input_characteristics',
  name: 'BJT Input Characteristics',
  category: 'basic_devices',
  description: 'Input characteristic curve (I_B vs V_BE) of a BJT.',
  components: [
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
    { id: 'Is', type: 'parameter', label: 'I_s', unit: 'fA', value: 10, min: 1, max: 1000, step: 10 },
  ],
  analysis: { dc_bias: false, small_signal: false, frequency_response: false, custom_plots: true },
  insights: [
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'Is', direction: 'increase', messages: ["Increasing IS alters the circuit parameters based on its specific role."] },
    { paramId: 'Is', direction: 'decrease', messages: ["Decreasing IS alters the circuit parameters based on its specific role."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));

export const bjtInputCharacteristicsSolver: SolverFn = (params) => {
  const Is = params.Is * 1e-15;
  const beta = params.beta;
  const VT = 0.026;

  const derivation: DerivationStep[] = [
    {
      label: 'Collector Current',
      latex: 'I_C = I_s e^{\\frac{V_{BE}}{V_T}}',
    },
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{I_C}{\\beta}',
    },
  ];

  const plotData: XYPlot = {
    id: 'bjt_input',
    title: 'BJT Input Characteristics',
    xLabel: 'Vbe (V)',
    yLabel: 'Ib (µA)',
    data: [],
  };

  const vceValues = [1, 5, 10];

  for (const vce of vceValues) {
    const points = [];
    for (let vbe = 0; vbe <= 0.8; vbe += 0.01) {
      // Early effect approximation for input characteristics (slightly higher Ib for higher Vce)
      // I_c = Is * exp(Vbe/Vt) * (1 + Vce/Va)
      // Assuming Early voltage Va = 100V
      const Va = 100;
      const Ic = Is * Math.exp(vbe / VT) * (1 + vce / Va);
      const Ib = Ic / beta;
      points.push({ x: vbe, y: Ib * 1e6 });
    }
    plotData.data.push({
      name: `Vce = ${vce}V`,
      points,
    });
  }

  return {
    dc_bias: {},
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    xy_plots: [plotData],
    derivation,
  };
};