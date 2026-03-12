/**
 * BJT Voltage-Divider Bias Configuration (DC)
 * Chapter 4: DC Biasing
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtVoltageDividerDcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_voltage_divider_dc',
    name: 'Voltage-Divider Bias Configuration (DC)',
    category: 'dc_biasing',
    description: 'The most popular BJT bias configuration due to its high stability and low sensitivity to variations in beta.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 22, min: 1, max: 50, step: 0.1 },
        { id: 'R1', type: 'resistor', label: 'R_1', unit: 'kΩ', value: 39, min: 1, max: 1000, step: 1 },
        { id: 'R2', type: 'resistor', label: 'R_2', unit: 'kΩ', value: 3.9, min: 0.1, max: 500, step: 0.1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 10, min: 0.1, max: 50, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.5, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 140, min: 10, max: 400, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
    ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Description',
            content: 'The voltage-divider bias configuration is probably the most common of all BJT biasing configurations. Its popularity is due primarily to its excellent stability—the DC operating point is largely independent of changes in the transistor beta (β) caused by temperature variations or component replacement [1].',
        },
        {
            title: 'Element Functions',
            content: '**Voltage Divider ($R_1$ & $R_2$):** These resistors sit across the $V_{CC}$ supply to set a stable, fixed DC voltage at the base of the transistor. Because the base current is usually very small, $R_1$ and $R_2$ act almost as a pure voltage divider [2].\n\n**Emitter Resistor ($R_E$):** Introduces negative feedback to stabilize the circuit. If $I_C$ tries to increase, the voltage drop across $R_E$ increases, which reduces the base-emitter voltage $V_{BE}$, lowering base current and opposing the initial rise in $I_C$ [3].\n\n**Collector Resistor ($R_C$):** Determines the voltage drop from $V_{CC}$ to the collector terminal, effectively setting the $V_{CE}$ output bias level [4].\n\n**Supply Voltage ($V_{CC}$):** Provides the necessary DC power to forward-bias the base-emitter junction and reverse-bias the base-collector junction for linear active region operation [5].'
        },
        {
            title: 'Notes and Considerations',
            content: 'There are two methods of analysis for this circuit: Exact and Approximate. The Exact method uses a Thevenin equivalent circuit looking into the base and works for all parameters [6]. The Approximate method assumes the base current is small enough to ignore and can be used if $\\beta R_E \\ge 10R_2$ [2]. Our solver utilizes the Exact Thevenin method to ensure perfect mathematical accuracy in all edge cases.',
        },
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'R1', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R1).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R1', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R1).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'R2', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R2).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R2', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R2).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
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

export const bjtVoltageDividerDcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const R1 = params.R1 * 1e3; // kΩ → Ω
    const R2 = params.R2 * 1e3;
    const RC = params.RC * 1e3;
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;

    // === DC BIAS (Exact Thevenin Analysis) ===
    const RTh = (R1 * R2) / (R1 + R2);
    const ETh = (R2 * VCC) / (R1 + R2);

    const Ib = (ETh - VBE) / (RTh + (beta + 1) * RE);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;

    const Vce = VCC - Ic * RC - Ie * RE;
    const Ve = Ie * RE;
    const Vb = VBE + Ve;
    const Vc = VCC - Ic * RC;

    const ICsat = VCC / (RC + RE); // Saturation current
    const VCEcutoff = VCC; // Cutoff voltage

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Thevenin Resistance',
            latex: 'R_{Th} = R_1 || R_2 = \\frac{R_1 R_2}{R_1 + R_2}',
            substituted: `R_{Th} = \\frac{${params.R1}\\text{k} \\cdot ${params.R2}\\text{k}}{${params.R1}\\text{k} + ${params.R2}\\text{k}}`,
            result: `R_{Th} = ${fmt(RTh / 1000)} \\text{ k}\\Omega`,
        },
        {
            label: 'Thevenin Voltage',
            latex: 'E_{Th} = \\frac{R_2 V_{CC}}{R_1 + R_2}',
            substituted: `E_{Th} = \\frac{${params.R2}\\text{k} \\cdot ${VCC}}{${params.R1}\\text{k} + ${params.R2}\\text{k}}`,
            result: `E_{Th} = ${fmt(ETh)} \\text{ V}`,
        },
        {
            label: 'Base Current',
            latex: 'I_B = \\frac{E_{Th} - V_{BE}}{R_{Th} + (\\beta + 1)R_E}',
            substituted: `I_B = \\frac{${fmt(ETh)} - ${VBE}}{${fmt(RTh / 1000)}\\text{k} + (${beta} + 1) \\cdot ${params.RE}\\text{k}}`,
            result: `I_B = ${fmtE(Ib)} \\text{ A} = ${fmt(Ib * 1e6)} \\text{ µA}`,
        },
        {
            label: 'Collector Current',
            latex: 'I_C = \\beta \\cdot I_B',
            substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)}`,
            result: `I_C = ${fmtE(Ic)} \\text{ A} = ${fmt(Ic * 1e3)} \\text{ mA}`,
        },
        {
            label: 'Emitter Current',
            latex: 'I_E = (\\beta + 1) \\cdot I_B',
            substituted: `I_E = (${beta} + 1) \\cdot ${fmtE(Ib)}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
        },
        {
            label: 'Collector-Emitter Voltage',
            latex: 'V_{CE} = V_{CC} - I_C R_C - I_E R_E',
            substituted: `V_{CE} = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)} - ${fmtE(Ie)} \\cdot ${fmt(RE)}`,
            result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
        },
        {
            label: 'Terminal Voltages',
            latex: 'V_E = I_E R_E, \\quad V_B = V_E + V_{BE}, \\quad V_C = V_{CC} - I_C R_C',
            substituted: `V_E = ${fmtE(Ie)} \\cdot ${fmt(RE)}, \\quad V_C = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)}`,
            result: `V_E = ${fmt(Ve)}\\text{ V}, \\quad V_B = ${fmt(Vb)}\\text{ V}, \\quad V_C = ${fmt(Vc)}\\text{ V}`,
        },
        {
            label: 'Saturation Current',
            latex: 'I_{C(sat)} = \\frac{V_{CC}}{R_C + R_E}',
            substituted: `I_{C(sat)} = \\frac{${VCC}}{${params.RC}\\text{k} + ${params.RE}\\text{k}}`,
            result: `I_{C(sat)} = ${fmt(ICsat * 1e3)} \\text{ mA}`,
        },
    ];

    // Optional Custom Plot strictly matching XYPlot type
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
            Rth: fmt(RTh / 1e3),
            Eth: fmt(ETh),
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
        xy_plots,
        derivation,
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};