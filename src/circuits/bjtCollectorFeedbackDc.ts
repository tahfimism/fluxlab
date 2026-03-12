/**
 * BJT Collector Feedback Configuration (DC)
 * Chapter 4: DC Biasing
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCollectorFeedbackDcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_collector_feedback_dc',
    name: 'Collector Feedback Configuration (DC)',
    category: 'dc_biasing',
    description: 'A bias configuration utilizing a feedback path from collector to base to improve bias stability.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 10, min: 1, max: 40, step: 0.1 },
        { id: 'RF', type: 'resistor', label: 'R_F', unit: 'kΩ', value: 250, min: 10, max: 2000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 4.7, min: 0.1, max: 50, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.2, min: 0.0, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 90, min: 10, max: 300, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
    ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Description',
            content: 'This configuration obtains an improved level of stability by introducing a feedback path from the collector terminal back to the base via the resistor $R_F$. If temperature increases and the collector current $I_C$ attempts to rise, the voltage drop across $R_C$ increases, which lowers the collector voltage $V_C$. This reduces the voltage across $R_F$, subsequently reducing $I_B$ and counteracting the initial rise in $I_C$.',
        },
        {
            title: 'Element Functions',
            content: '**Feedback Resistor ($R_F$):** Establishes the negative DC feedback loop. It links the output voltage level back to the input base current, acting as the primary stabilization mechanism against beta and temperature variations.\n\n**Collector Resistor ($R_C$):** Determines the voltage drop from the supply $V_{CC}$ to the collector terminal. Because the feedback resistor is tied to the collector, the current through $R_C$ is technically $I_C\' = I_C + I_B$.\n\n**Emitter Resistor ($R_E$):** Provides an additional layer of stability through emitter feedback (similar to the Emitter-Bias configuration). Can sometimes be omitted ($0 \\Omega$), reducing the reflected feedback to just $R_C$.\n\n**Supply Voltage ($V_{CC}$):** Provides the necessary DC power to forward-bias the base-emitter junction and reverse-bias the base-collector junction for operation in the linear active region.',
        },
        {
            title: 'Notes and Considerations',
            content: 'The feedback path results in a reflection of the resistance $R_C$ back to the input circuit, much like the reflection of $R_E$. In strict mathematical reality, the current flowing through $R_C$ is $I_C\' = I_C + I_B$. However, since $I_C \\gg I_B$, the approximation $I_C\' \\approx I_C$ is standard practice and is used in these derivations.',
        },
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RF', direction: 'increase', messages: ["Increases the resistance of RF.","According to Ohm's law, this will decrease the current through this branch if voltage is constant.","Increases the voltage drop across it for a given current, potentially altering the bias point."] },
    { paramId: 'RF', direction: 'decrease', messages: ["Decreases the resistance of RF.","According to Ohm's law, this will increase the current through this branch if voltage is constant.","Decreases the voltage drop across it for a given current."] },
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

export const bjtCollectorFeedbackDcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RF = params.RF * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;

    // === DC BIAS (Using standard textbook approximations: Ic' ≈ Ic and Ie ≈ Ic) ===
    const Ib = (VCC - VBE) / (RF + beta * (RC + RE));
    const Ic = beta * Ib;

    // Applying the approximations for terminal voltages
    const Vce = VCC - Ic * (RC + RE);
    const Ve = Ic * RE; // IE ≈ IC
    const Vc = VCC - Ic * RC; // IC' ≈ IC
    const Vb = VBE + Ve;

    const ICsat = VCC / (RC + RE); // Saturation current when VCE = 0V
    const VCEcutoff = VCC; // Cutoff voltage when IC = 0A

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Input Loop KVL & Approximations',
            latex: 'V_{CC} - I_C\' R_C - I_B R_F - V_{BE} - I_E R_E = 0',
            substituted: `\\text{Assume } I_C\' \\approx \\beta I_B \\text{ and } I_E \\approx \\beta I_B`,
            result: `V_{CC} - V_{BE} - \\beta I_B (R_C + R_E) - I_B R_F = 0`,
        },
        {
            label: 'Base Current',
            latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_F + \\beta(R_C + R_E)}',
            substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RF}\\text{k} + ${beta}(${params.RC}\\text{k} + ${params.RE}\\text{k})}`,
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
            latex: 'V_{CE} = V_{CC} - I_C(R_C + R_E)',
            substituted: `V_{CE} = ${VCC} - ${fmtE(Ic)} \\cdot (${params.RC}\\text{k} + ${params.RE}\\text{k})`,
            result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
        },
        {
            label: 'Terminal Voltages',
            latex: 'V_E = I_C R_E, \\quad V_C = V_{CC} - I_C R_C, \\quad V_B = V_{BE} + V_E',
            substituted: `V_E = ${fmtE(Ic)} \\cdot ${params.RE}\\text{k}, \\quad V_C = ${VCC} - ${fmtE(Ic)} \\cdot ${params.RC}\\text{k}`,
            result: `V_E = ${fmt(Ve)}\\text{ V}, \\quad V_C = ${fmt(Vc)}\\text{ V}, \\quad V_B = ${fmt(Vb)}\\text{ V}`,
        },
        {
            label: 'Saturation Current',
            latex: 'I_{C(sat)} = \\frac{V_{CC}}{R_C + R_E}',
            substituted: `I_{C(sat)} = \\frac{${VCC}}{${params.RC}\\text{k} + ${params.RE}\\text{k}}`,
            result: `I_{C(sat)} = ${fmt(ICsat * 1e3)} \\text{ mA}`,
        },
    ];

    // Plot matching strictly with the XYPlot type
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
        xy_plots,
        derivation,
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};