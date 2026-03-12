/**
 * Diode I-V Characteristics
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const diodeCharacteristicsTemplate: CircuitTemplate = {
  circuit_id: 'diode_characteristics',
  name: 'Diode I-V Characteristics',
  category: 'basic_devices',
  description: 'Forward and reverse I-V characteristics of a PN junction diode.',
  components: [
    { id: 'Is', type: 'parameter', label: 'I_s', unit: 'nA', value: 1, min: 0.01, max: 100, step: 0.1 },
    { id: 'n', type: 'parameter', label: 'n', unit: '', value: 1.5, min: 1, max: 2, step: 0.1 },
    { id: 'Vbr', type: 'parameter', label: 'V_{br}', unit: 'V', value: 50, min: 5, max: 100, step: 1 },
  ],
  analysis: { dc_bias: false, small_signal: false, frequency_response: false, custom_plots: true },
  insights: [
    { paramId: 'Is', direction: 'increase', messages: ["Increasing IS alters the circuit parameters based on its specific role."] },
    { paramId: 'Is', direction: 'decrease', messages: ["Decreasing IS alters the circuit parameters based on its specific role."] },
    { paramId: 'n', direction: 'increase', messages: ["Increasing N alters the circuit parameters based on its specific role."] },
    { paramId: 'n', direction: 'decrease', messages: ["Decreasing N alters the circuit parameters based on its specific role."] },
    { paramId: 'Vbr', direction: 'increase', messages: ["Increasing VBR alters the circuit parameters based on its specific role."] },
    { paramId: 'Vbr', direction: 'decrease', messages: ["Decreasing VBR alters the circuit parameters based on its specific role."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));

export const diodeCharacteristicsSolver: SolverFn = (params) => {
  const Is = params.Is * 1e-9;
  const n = params.n;
  const Vbr = params.Vbr;
  const VT = 0.026;

  const derivation: DerivationStep[] = [
    {
      label: 'Shockley Diode Equation',
      latex: 'I_D = I_s \\left( e^{\\frac{V_D}{n V_T}} - 1 \\right)',
    },
    {
      label: 'Reverse Breakdown',
      latex: 'I_D \\to -\\infty \\text{ as } V_D \\to -V_{br}',
    },
  ];

  const plotData: XYPlot = {
    id: 'diode_iv',
    title: 'Diode I-V Characteristic',
    xLabel: 'Vd (V)',
    yLabel: 'Id (mA)',
    data: [
      {
        name: 'Forward/Reverse',
        points: [],
      }
    ],
  };

  for (let vd = -Vbr - 0.5; vd <= 0.8; vd += 0.01) {
    let id = 0;
    if (vd > -Vbr + 0.5) {
      id = Is * (Math.exp(vd / (n * VT)) - 1);
    } else {
      // simulate breakdown
      const breakdownCurrent = -1e-3 * Math.exp(-(vd + Vbr) * 10);
      id = Is * (Math.exp(vd / (n * VT)) - 1) + breakdownCurrent;
    }
    plotData.data[0].points.push({ x: vd, y: id * 1e3 });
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