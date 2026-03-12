/**
 * BJT Darlington Configuration (DC)
 * Chapter 4/5: Multiple BJT Networks
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtDarlingtonDcTemplate: CircuitTemplate = {
  circuit_id: 'bjt_darlington_dc',
  name: 'Darlington Configuration (DC)',
  category: 'dc_biasing',
  description: 'A multiple-BJT network where the emitter of the first transistor feeds directly into the base of the second, resulting in a compounded current gain.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 18, min: 1, max: 40, step: 0.1 },
    { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 3300, min: 100, max: 10000, step: 10 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 0.39, min: 0.01, max: 10, step: 0.01 },
    { id: 'beta1', type: 'parameter', label: 'β_1', unit: '', value: 80, min: 10, max: 300, step: 1 },
    { id: 'beta2', type: 'parameter', label: 'β_2', unit: '', value: 100, min: 10, max: 300, step: 1 },
    { id: 'VBE1', type: 'parameter', label: 'V_{BE1}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
    { id: 'VBE2', type: 'parameter', label: 'V_{BE2}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
  configExplanation: [
    {
      title: 'Configuration Description',
      content: 'The Darlington configuration consists of two bipolar junction transistors connected such that the emitter of the first transistor (Q1) is directly coupled to the base of the second transistor (Q2). The collectors of both transistors are typically tied together to the supply voltage. The primary advantage of this arrangement is that it acts as a single transistor with a massive compounded current gain ($\\beta_D \\approx \\beta_1 \\beta_2$).'
    },
    {
      title: 'Element Functions',
      content: '**Transistors ($Q_1$ & $Q_2$):** Q1 acts as a buffer and current amplifier that drives the base of Q2. Because Q2 handles the bulk of the output current, it is usually a higher-power transistor than Q1, hence they often have different $\\beta$ values.\n\n**Base Resistor ($R_B$):** Sets the extremely small input base current for Q1. Because the effective input impedance is exceptionally high, $R_B$ values are often in the Mega-ohm range.\n\n**Emitter Resistor ($R_E$):** Dictates the output terminal voltage ($V_{E2}$) and the overall emitter current. \n\n**Supply Voltage ($V_{CC}$):** Biases the collectors of both transistors directly, while providing the source voltage to drive the base current through $R_B$.'
    },
    {
      title: 'Notes and Considerations',
      content: 'Because there are two base-emitter junctions in series, the total voltage drop from the first base to the second emitter is $V_{BE1} + V_{BE2}$ (typically around $1.4\\text{ V}$). The total current gain $\\beta_D$ allows this configuration to provide incredibly high input impedance when used as an emitter-follower (AC domain).'
    }
  ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
    { paramId: 'beta1', direction: 'increase', messages: ["Increasing BETA1 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta1', direction: 'decrease', messages: ["Decreasing BETA1 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta2', direction: 'increase', messages: ["Increasing BETA2 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta2', direction: 'decrease', messages: ["Decreasing BETA2 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE1', direction: 'increase', messages: ["Increasing VBE1 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE1', direction: 'decrease', messages: ["Decreasing VBE1 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE2', direction: 'increase', messages: ["Increasing VBE2 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE2', direction: 'decrease', messages: ["Decreasing VBE2 alters the circuit parameters based on its specific role."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtDarlingtonDcSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const RB = params.RB * 1e3; // kΩ → Ω
  const RE = params.RE * 1e3;
  const beta1 = params.beta1;
  const beta2 = params.beta2;
  const VBE1 = params.VBE1;
  const VBE2 = params.VBE2;

  // === DC BIAS (Darlington Approximations) ===
  const betaD = beta1 * beta2;
  
  // Input loop KVL: VCC - IB1*RB - VBE1 - VBE2 - IE2*RE = 0
  // Substitute IE2 ≈ betaD * IB1
  const Ib1 = (VCC - VBE1 - VBE2) / (RB + betaD * RE);
  
  const Ie2 = betaD * Ib1; 
  const Ic2 = Ie2; // IC2 ≈ IE2
  
  // Terminal Voltages
  const Ve2 = Ie2 * RE;
  const Vc1 = VCC;
  const Vc2 = VCC;
  const Vb1 = VCC - Ib1 * RB; // Also equal to Ve2 + VBE1 + VBE2
  
  const Vce2 = Vc2 - Ve2;

  const ICsat = VCC / RE; // Saturation current when VCE2 = 0V
  const VCEcutoff = VCC; // Cutoff voltage

  // === DERIVATION STEPS ===
  const derivation: DerivationStep[] = [
    {
      label: 'Darlington Current Gain ($\\beta_D$)',
      latex: '\\beta_D = \\beta_1 \\cdot \\beta_2',
      substituted: `\\beta_D = ${beta1} \\cdot ${beta2}`,
      result: `\\beta_D = ${betaD}`,
    },
    {
      label: 'Base Current ($I_{B1}$)',
      latex: 'I_{B1} = \\frac{V_{CC} - V_{BE1} - V_{BE2}}{R_B + \\beta_D R_E}',
      substituted: `I_{B1} = \\frac{${VCC} - ${VBE1} - ${VBE2}}{${params.RB}\\text{k} + (${betaD}) \\cdot ${params.RE}\\text{k}}`,
      result: `I_{B1} = ${fmtE(Ib1)} \\text{ A} = ${fmt(Ib1 * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Output Emitter Current ($I_{E2}$)',
      latex: 'I_{E2} \\approx \\beta_D I_{B1}',
      substituted: `I_{E2} = ${betaD} \\cdot ${fmtE(Ib1)}`,
      result: `I_{E2} = ${fmt(Ie2 * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Terminal Voltages ($V_C$, $V_{E2}$, $V_{B1}$)',
      latex: 'V_{C1,2} = V_{CC}, \\quad V_{E2} = I_{E2} R_E, \\quad V_{B1} = V_{CC} - I_{B1} R_B',
      substituted: `V_{E2} = ${fmtE(Ie2)} \\cdot ${params.RE}\\text{k}, \\quad V_{B1} = ${VCC} - ${fmtE(Ib1)} \\cdot ${params.RB}\\text{k}`,
      result: `V_C = ${fmt(Vc2)}\\text{ V}, \\quad V_{E2} = ${fmt(Ve2)}\\text{ V}, \\quad V_{B1} = ${fmt(Vb1)}\\text{ V}`,
    },
    {
      label: 'Collector-Emitter Voltage ($Q_2$)',
      latex: 'V_{CE2} = V_{C2} - V_{E2} = V_{CC} - V_{E2}',
      substituted: `V_{CE2} = ${VCC} - ${fmt(Ve2)}`,
      result: `V_{CE2} = ${fmt(Vce2)} \\text{ V}`,
    },
    {
      label: 'Saturation Current',
      latex: 'I_{C(sat)} \\approx \\frac{V_{CC}}{R_E}',
      substituted: `I_{C(sat)} = \\frac{${VCC}}{${params.RE}\\text{k}}`,
      result: `I_{C(sat)} = ${fmt(ICsat * 1e3)} \\text{ mA}`,
    },
  ];

  // Custom Plot mapping strictly to the XYPlot type
  const xy_plots: XYPlot[] = [
    {
      id: "dc_load_line",
      title: "DC Load Line (Q2 Output)",
      xLabel: "V_{CE2} (V)",
      yLabel: "I_{C2} (mA)",
      data: [
        {
          name: "Load Line",
          points: [
            { x: 0, y: ICsat * 1e3 },
            { x: VCEcutoff, y: 0 }
          ]
        },
        {
          name: "Q-Point",
          points: [
            { x: Vce2, y: Ic2 * 1e3 }
          ]
        }
      ]
    }
  ];

  return {
    dc_bias: {
      betaD: betaD,
      Ib1: fmt(Ib1 * 1e6),
      Ic2: fmt(Ic2 * 1e3),
      Ie2: fmt(Ie2 * 1e3),
      Vce2: fmt(Vce2),
      Vb1: fmt(Vb1),
      Vc2: fmt(Vc2),
      Ve2: fmt(Ve2),
      ICsat: fmt(ICsat * 1e3),
    },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    xy_plots,
    derivation,
    operating_point: { Vce: fmt(Vce2), Ic: fmt(Ic2 * 1e3) },
  };
};