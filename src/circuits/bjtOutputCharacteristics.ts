/**
 * BJT Output Characteristics
 */
import { CircuitTemplate, SolverFn, DerivationStep, IcVcePoint } from '@/types/circuit';

export const bjtOutputCharacteristicsTemplate: CircuitTemplate = {
  circuit_id: 'bjt_output_characteristics',
  name: 'BJT Output Characteristics',
  category: 'basic_devices',
  description: 'Output characteristic curves (I_C vs V_CE) of a BJT.',
  components: [
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
    { id: 'Va', type: 'parameter', label: 'V_A', unit: 'V', value: 100, min: 50, max: 500, step: 10 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false },
  insights: [
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'Va', direction: 'increase', messages: ["Increasing VA alters the circuit parameters based on its specific role."] },
    { paramId: 'Va', direction: 'decrease', messages: ["Decreasing VA alters the circuit parameters based on its specific role."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));

export const bjtOutputCharacteristicsSolver: SolverFn = (params) => {
  const beta = params.beta;
  const Va = params.Va; // Early voltage

  const derivation: DerivationStep[] = [
    {
      label: 'Collector Current (Active Region)',
      latex: 'I_C = \\beta I_B \\left( 1 + \\frac{V_{CE}}{V_A} \\right)',
    },
    {
      label: 'Saturation Region',
      latex: 'I_C \\approx \\beta I_B \\frac{V_{CE}}{V_{CE,sat}}',
    },
  ];

  // === Ic-Vce CURVES ===
  const ic_vce_curves: IcVcePoint[][] = [];
  const ibValues = [10e-6, 20e-6, 40e-6, 60e-6, 80e-6]; // 10µA to 80µA
  const VCC = 15;
  const VceSat = 0.3;

  for (const ib of ibValues) {
    const curve: IcVcePoint[] = [];
    for (let vce = 0; vce <= VCC; vce += VCC / 50) {
      let ic = 0;
      if (vce < VceSat) {
        // Saturation region approximation
        ic = beta * ib * (vce / VceSat);
      } else {
        // Active region with Early effect
        ic = beta * ib * (1 + vce / Va);
      }
      curve.push({ Vce: vce, Ic: ic * 1e3, Ib: ib * 1e6 }); // mA, µA
    }
    ic_vce_curves.push(curve);
  }

  return {
    dc_bias: {},
    small_signal: {},
    frequency_response: [],
    ic_vce_curves,
    transient: [],
    derivation,
  };
};