/**
 * BJT Cascode Configuration (DC)
 * Chapter 4: Multiple BJT Networks
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCascodeDcTemplate: CircuitTemplate = {
  circuit_id: 'bjt_cascode_dc',
  name: 'Cascode Configuration (DC)',
  category: 'dc_biasing',
  description: 'A multiple-BJT network consisting of a common-emitter stage directly driving a common-base stage, designed for high-frequency applications.',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 18, min: 1, max: 40, step: 0.1 },
    { id: 'R1', type: 'resistor', label: 'R_1', unit: 'kΩ', value: 6.8, min: 0.1, max: 100, step: 0.1 },
    { id: 'R2', type: 'resistor', label: 'R_2', unit: 'kΩ', value: 4.7, min: 0.1, max: 100, step: 0.1 },
    { id: 'R3', type: 'resistor', label: 'R_3', unit: 'kΩ', value: 3.3, min: 0.1, max: 100, step: 0.1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 20, step: 0.1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.2, min: 0.1, max: 20, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 10, max: 300, step: 1 },
    { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
  configExplanation: [
    {
      title: 'Configuration Description',
      content: 'The cascode configuration connects two transistors in series. The lower transistor ($Q_1$) is set up as a common-emitter amplifier, while the upper transistor ($Q_2$) operates as a common-base amplifier. By stacking them, $Q_2$ provides a low input impedance load to $Q_1$, which drastically reduces the Miller capacitance effect and dramatically improves the overall high-frequency bandwidth of the system.',
    },
    {
      title: 'Element Functions',
      content: '**Voltage Divider ($R_1$, $R_2$, $R_3$):** A three-resistor voltage divider is tied across $V_{CC}$ to establish independent, stable DC base bias voltages ($V_{B1}$ and $V_{B2}$) for both transistors simultaneously.\n\n**Transistors ($Q_1$ & $Q_2$):** $Q_1$ provides the initial current control based on its base voltage. Because they are in series, the collector current of $Q_1$ becomes the emitter current of $Q_2$ ($I_{C1} \\approx I_{E2}$).\n\n**Collector Resistor ($R_C$):** Establishes the final output voltage drop at the collector of $Q_2$.\n\n**Emitter Resistor ($R_E$):** Provides bias stability for the entire stacked network by regulating the current out of $Q_1$.'
    },
    {
      title: 'Notes and Considerations',
      content: 'For the DC analysis to be straightforward, we assume that the base currents $I_{B1}$ and $I_{B2}$ are negligibly small compared to the current flowing straight down through the $R_1-R_2-R_3$ divider string. This "Approximate Analysis" is standard practice and allows us to easily calculate $V_{B1}$ and $V_{B2}$ using simple voltage division.'
    }
  ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'R1', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R1).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R1', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R1).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'R2', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R2).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R2', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R2).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'R3', direction: 'increase', messages: ["Increases the resistance of R3.","According to Ohm's law, this will decrease the current through this branch if voltage is constant.","Increases the voltage drop across it for a given current, potentially altering the bias point."] },
    { paramId: 'R3', direction: 'decrease', messages: ["Decreases the resistance of R3.","According to Ohm's law, this will increase the current through this branch if voltage is constant.","Decreases the voltage drop across it for a given current."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'VBE', direction: 'increase', messages: ["Models a higher forward voltage drop for the base-emitter junction.","Decreases the available voltage across the base resistor, reducing base current (Ib).","Shifts the Q-point slightly towards cutoff."] },
    { paramId: 'VBE', direction: 'decrease', messages: ["Models a lower forward voltage drop for the base-emitter junction (e.g. at higher temperatures).","Increases the available voltage across the base resistor, increasing base current (Ib).","Shifts the Q-point slightly towards saturation."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCascodeDcSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const R1 = params.R1 * 1e3; // kΩ → Ω
  const R2 = params.R2 * 1e3;
  const R3 = params.R3 * 1e3;
  const RC = params.RC * 1e3;
  const RE = params.RE * 1e3;
  const beta = params.beta;
  const VBE = params.VBE;

  // === DC BIAS (Approximate Voltage Divider Method) ===
  const R_total = R1 + R2 + R3;
  
  // Base voltages
  const Vb1 = VCC * (R3 / R_total);
  const Vb2 = VCC * ((R2 + R3) / R_total);
  
  // Q1 Emitter and Current
  const Ve1 = Vb1 - VBE;
  const Ie1 = Ve1 / RE;
  const Ic1 = Ie1; // Approximation: IC ≈ IE
  
  // Q2 Terminal Voltages and Current
  const Ie2 = Ic1;
  const Ic2 = Ie2;
  const Ve2 = Vb2 - VBE;
  
  const Vc1 = Ve2; // Collector of Q1 is tied to Emitter of Q2
  const Vc2 = VCC - Ic2 * RC;

  // C-E drops
  const Vce1 = Vc1 - Ve1;
  const Vce2 = Vc2 - Ve2;

  const ICsat = VCC / (RC + RE); // Theoretical saturation of the entire stack

  // === DERIVATION STEPS ===
  const derivation: DerivationStep[] = [
    {
      label: 'Base Bias Voltages ($V_{B1}, V_{B2}$)',
      latex: 'V_{B1} = V_{CC}\\frac{R_3}{R_1+R_2+R_3}, \\quad V_{B2} = V_{CC}\\frac{R_2+R_3}{R_1+R_2+R_3}',
      substituted: `V_{B1} = ${VCC}\\frac{${params.R3}\\text{k}}{${params.R1 + params.R2 + params.R3}\\text{k}}, \\quad V_{B2} = ${VCC}\\frac{${params.R2 + params.R3}\\text{k}}{${params.R1 + params.R2 + params.R3}\\text{k}}`,
      result: `V_{B1} = ${fmt(Vb1)}\\text{ V}, \\quad V_{B2} = ${fmt(Vb2)}\\text{ V}`,
    },
    {
      label: 'Emitter Voltage & Current ($Q_1$)',
      latex: 'V_{E1} = V_{B1} - V_{BE}, \\quad I_{E1} = \\frac{V_{E1}}{R_E}',
      substituted: `V_{E1} = ${fmt(Vb1)} - ${VBE}, \\quad I_{E1} = \\frac{${fmt(Ve1)}}{${params.RE}\\text{k}}`,
      result: `V_{E1} = ${fmt(Ve1)}\\text{ V}, \\quad I_{E1} \\approx I_{C1} = ${fmt(Ie1 * 1e3)}\\text{ mA}`,
    },
    {
      label: 'Current Propagation to $Q_2$',
      latex: 'I_{C2} \\approx I_{E2} = I_{C1}',
      substituted: `I_{C2} = ${fmt(Ic1 * 1e3)}\\text{ mA}`,
      result: `I_{C2} = ${fmt(Ic2 * 1e3)}\\text{ mA}`,
    },
    {
      label: 'Emitter Voltage ($Q_2$) / Collector Voltage ($Q_1$)',
      latex: 'V_{E2} = V_{B2} - V_{BE}, \\quad V_{C1} = V_{E2}',
      substituted: `V_{E2} = ${fmt(Vb2)} - ${VBE}`,
      result: `V_{E2} = V_{C1} = ${fmt(Ve2)}\\text{ V}`,
    },
    {
      label: 'Output Collector Voltage ($Q_2$)',
      latex: 'V_{C2} = V_{CC} - I_{C2} R_C',
      substituted: `V_{C2} = ${VCC} - ${fmtE(Ic2)} \\cdot ${params.RC}\\text{k}`,
      result: `V_{C2} = ${fmt(Vc2)}\\text{ V}`,
    },
    {
      label: 'Collector-Emitter Voltages',
      latex: 'V_{CE1} = V_{C1} - V_{E1}, \\quad V_{CE2} = V_{C2} - V_{E2}',
      substituted: `V_{CE1} = ${fmt(Vc1)} - ${fmt(Ve1)}, \\quad V_{CE2} = ${fmt(Vc2)} - ${fmt(Ve2)}`,
      result: `V_{CE1} = ${fmt(Vce1)}\\text{ V}, \\quad V_{CE2} = ${fmt(Vce2)}\\text{ V}`,
    },
  ];

  // Custom Plot mapping strictly to the XYPlot type for the main output Q2
  const xy_plots: XYPlot[] = [
    {
      id: "dc_load_line_q2",
      title: "DC Load Line (Q2 Output)",
      xLabel: "V_{CE2} (V)",
      yLabel: "I_{C2} (mA)",
      data: [
        {
          name: "Load Line",
          points: [
            { x: 0, y: ICsat * 1e3 },
            { x: VCC, y: 0 }
          ]
        },
        {
          name: "Q2-Point",
          points: [
            { x: Vce2, y: Ic2 * 1e3 }
          ]
        }
      ]
    }
  ];

  return {
    dc_bias: {
      Vb1: fmt(Vb1),
      Vb2: fmt(Vb2),
      Ve1: fmt(Ve1),
      Ve2: fmt(Ve2),
      Vc1: fmt(Vc1),
      Vc2: fmt(Vc2),
      Ic1: fmt(Ic1 * 1e3),
      Ic2: fmt(Ic2 * 1e3),
      Vce1: fmt(Vce1),
      Vce2: fmt(Vce2),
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