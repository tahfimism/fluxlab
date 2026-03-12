/**
 * BJT Common-Base Configuration (DC)
 * Chapter 4: DC Biasing
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCommonBaseDcTemplate: CircuitTemplate = {
  circuit_id: 'bjt_common_base_dc',
  name: 'Common-Base Configuration (DC)',
  category: 'dc_biasing',
  description: 'A dual-supply bias configuration where the base is grounded, often used for its low input impedance and high high-frequency response in AC applications.',
  components: [
    { id: 'VEE', type: 'voltage_source', label: 'V_{EE}', unit: 'V', value: 4, min: 1, max: 30, step: 0.1 },
    { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 10, min: 1, max: 30, step: 0.1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.2, min: 0.1, max: 20, step: 0.1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.4, min: 0.1, max: 20, step: 0.1 },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 60, min: 10, max: 300, step: 1 },
    { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
  ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
  configExplanation: [
    {
      title: 'Configuration Description',
      content: 'The common-base configuration is unique in that the base terminal is connected directly to ground. It typically utilizes two separate DC voltage supplies: one ($V_{EE}$) to forward-bias the base-emitter junction and another ($V_{CC}$) to reverse-bias the base-collector junction. In the AC domain, this configuration offers very low input impedance and high output impedance.',
    },
    {
      title: 'Element Functions',
      content: '**Emitter Supply ($V_{EE}$):** Applied to the emitter leg to establish the forward bias of the base-emitter junction. Because the base is at 0V, $V_{EE}$ strictly determines the emitter current alongside $R_E$.\n\n**Collector Supply ($V_{CC}$):** Applied to the collector leg to ensure the base-collector junction remains reverse-biased, keeping the BJT in the linear active region.\n\n**Emitter Resistor ($R_E$):** Limits and defines the emitter current ($I_E$). In a common-base circuit, $I_E$ is effectively independent of the transistor beta ($\\beta$).\n\n**Collector Resistor ($R_C$):** Defines the output collector voltage level $V_C$.'
    },
    {
      title: 'Notes and Considerations',
      content: 'Because the base is tied directly to ground, the base voltage $V_B = 0\\text{ V}$. This inherently forces the emitter voltage $V_E$ to be exactly $-V_{BE}$ (typically $-0.7\\text{ V}$). Furthermore, since the emitter current $I_E$ is set primarily by $V_{EE}$ and $R_E$, the configuration is exceptionally stable against variations in transistor $\\beta$.',
    },
  ],
  insights: [
    { paramId: 'VEE', direction: 'increase', messages: ["Makes the negative supply less negative (closer to 0V).","Can reduce the dynamic range for negative signal swings.","May alter the bias point of the active components."] },
    { paramId: 'VEE', direction: 'decrease', messages: ["Makes the negative supply more negative.","Increases the dynamic range for negative signal swings.","Increases total voltage across the circuit, increasing power dissipation."] },
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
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

export const bjtCommonBaseDcSolver: SolverFn = (params, options) => {
  const VEE = params.VEE;
  const VCC = params.VCC;
  const RE = params.RE * 1e3; // kΩ → Ω
  const RC = params.RC * 1e3;
  const beta = params.beta;
  const VBE = params.VBE;

  // === DC BIAS ===
  const Ie = (VEE - VBE) / RE;
  const Ib = Ie / (beta + 1);
  const Ic = beta * Ib; // Or approximately Ic ≈ Ie
  
  // Terminal Voltages
  const Vb = 0; // Base is grounded
  const Ve = -VBE; // Since VB = 0, VB - VE = VBE -> 0 - VE = 0.7 -> VE = -0.7V
  const Vc = VCC - Ic * RC;
  
  const Vce = Vc - Ve; 
  const Vcb = Vc - Vb;

  const ICsat = (VCC + VEE) / (RC + RE); // Saturation current when VCE = 0V
  const VCEcutoff = VCC + VEE; // Cutoff voltage when IC = 0A

  // === DERIVATION STEPS ===
  const derivation: DerivationStep[] = [
    {
      label: 'Emitter Current',
      latex: 'I_E = \\frac{V_{EE} - V_{BE}}{R_E}',
      substituted: `I_E = \\frac{${VEE} - ${VBE}}{${params.RE}\\text{k}}`,
      result: `I_E = ${fmtE(Ie)} \\text{ A} = ${fmt(Ie * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Base & Collector Currents',
      latex: 'I_B = \\frac{I_E}{\\beta + 1} \\quad \\text{and} \\quad I_C = \\beta I_B',
      substituted: `I_B = \\frac{${fmt(Ie * 1e3)}\\text{m}}{${beta} + 1}`,
      result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}, \\quad I_C = ${fmt(Ic * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Terminal Voltages (to Ground)',
      latex: 'V_B = 0\\text{ V}, \\quad V_E = -V_{BE}, \\quad V_C = V_{CC} - I_C R_C',
      substituted: `V_E = -${VBE}, \\quad V_C = ${VCC} - ${fmtE(Ic)} \\cdot ${params.RC}\\text{k}`,
      result: `V_B = 0\\text{ V}, \\quad V_E = ${fmt(Ve)}\\text{ V}, \\quad V_C = ${fmt(Vc)}\\text{ V}`,
    },
    {
      label: 'Collector-Base Voltage',
      latex: 'V_{CB} = V_C - V_B',
      substituted: `V_{CB} = ${fmt(Vc)} - 0`,
      result: `V_{CB} = ${fmt(Vcb)} \\text{ V}`,
    },
    {
      label: 'Collector-Emitter Voltage',
      latex: 'V_{CE} = V_C - V_E = V_{EE} + V_{CC} - I_E(R_C + R_E)',
      substituted: `V_{CE} = ${fmt(Vc)} - (${fmt(Ve)})`,
      result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
    },
    {
      label: 'Saturation Current',
      latex: 'I_{C(sat)} = \\frac{V_{CC} + V_{EE}}{R_C + R_E}',
      substituted: `I_{C(sat)} = \\frac{${VCC} + ${VEE}}{${params.RC}\\text{k} + ${params.RE}\\text{k}}`,
      result: `I_{C(sat)} = ${fmt(ICsat * 1e3)} \\text{ mA}`,
    },
  ];

  // Custom Plot mapping strictly to the XYPlot type
  const xy_plots: XYPlot[] = [
    {
      id: "dc_load_line",
      title: "DC Load Line",
      xLabel: "V_{CE} (V)",
      yLabel: "I_C (mA)",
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
            { x: Vce, y: Ic * 1e3 }
          ]
        }
      ]
    }
  ];

  return {
    dc_bias: {
      Ib: fmt(Ib * 1e6),
      Ic: fmt(Ic * 1e3),
      Ie: fmt(Ie * 1e3),
      Vce: fmt(Vce),
      Vcb: fmt(Vcb),
      Vb: fmt(Vb),
      Vc: fmt(Vc),
      Ve: fmt(Ve),
      ICsat: fmt(ICsat * 1e3),
    },
    small_signal: {},
    frequency_response: [],
    ic_vce_curves: [],
    transient: [],
    xy_plots,
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
  };
};