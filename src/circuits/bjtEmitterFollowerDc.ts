/**
 * BJT Emitter-Follower (Common-Collector) Configuration (DC)
 * Chapter 4: DC Biasing
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtEmitterFollowerDcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_emitter_follower_dc',
    name: 'Emitter-Follower Configuration (DC)',
    category: 'dc_biasing',
    description: 'A bias configuration where the output is taken from the emitter, utilizing a grounded collector and a negative emitter supply.',
    components: [
        { id: 'VEE', type: 'voltage_source', label: 'V_{EE}', unit: 'V', value: 20, min: 1, max: 40, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 240, min: 10, max: 2000, step: 1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 2, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 90, min: 10, max: 300, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
    ],
  analysis: { dc_bias: true, small_signal: false, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Description',
            content: 'The common-collector or emitter-follower configuration takes its output from the emitter terminal. The specific DC bias arrangement shown here utilizes a single negative supply ($V_{EE}$) connected to the emitter leg, while the base resistor and the collector terminal are tied directly to ground.',
        },
        {
            title: 'Element Functions',
            content: '**Negative Supply ($V_{EE}$):** Provides the necessary negative potential to forward-bias the base-emitter junction since the base is referenced to ground via $R_B$.\n\n**Base Resistor ($R_B$):** Provides a DC path to ground for the base current and sets the input bias level.\n\n**Emitter Resistor ($R_E$):** Establishes the emitter current. The voltage drop across this resistor defines the output terminal voltage ($V_E$) with respect to ground.\n\n**Collector Connection:** Tied directly to ground ($0\\text{ V}$). Since the emitter operates at a negative potential ($-V_{EE} + I_E R_E$), the collector-emitter voltage $V_{CE}$ remains positive, maintaining operation in the linear active region.',
        },
        {
            title: 'Notes and Considerations',
            content: 'Because the collector is grounded, $V_C = 0\\text{ V}$. This makes the collector-emitter voltage mathematically equal to the negation of the emitter voltage ($V_{CE} = -V_E$). The maximum theoretical saturation current $I_{C(sat)}$ is determined entirely by the $V_{EE}$ supply and the emitter resistor $R_E$.',
        },
    ],
  insights: [
    { paramId: 'VEE', direction: 'increase', messages: ["Makes the negative supply less negative (closer to 0V).","Can reduce the dynamic range for negative signal swings.","May alter the bias point of the active components."] },
    { paramId: 'VEE', direction: 'decrease', messages: ["Makes the negative supply more negative.","Increases the dynamic range for negative signal swings.","Increases total voltage across the circuit, increasing power dissipation."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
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

export const bjtEmitterFollowerDcSolver: SolverFn = (params, options) => {
    const VEE = params.VEE;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;

    // === DC BIAS ===
    const Ib = (VEE - VBE) / (RB + (beta + 1) * RE);
    const Ie = (beta + 1) * Ib;
    const Ic = beta * Ib;

    // Terminal Voltages
    const Vc = 0; // Collector is tied to ground
    const Ve = -VEE + Ie * RE;
    const Vb = -Ib * RB;
    const Vce = Vc - Ve;

    const ICsat = VEE / RE; // Saturation current
    const VCEcutoff = VEE; // Cutoff voltage

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Input Loop KVL',
            latex: '-I_B R_B - V_{BE} - I_E R_E + V_{EE} = 0',
            substituted: `\\text{Substitute } I_E = (\\beta + 1)I_B \\text{ into the KVL equation.}`,
            result: `I_B(R_B + (\\beta + 1)R_E) = V_{EE} - V_{BE}`,
        },
        {
            label: 'Base Current',
            latex: 'I_B = \\frac{V_{EE} - V_{BE}}{R_B + (\\beta + 1)R_E}',
            substituted: `I_B = \\frac{${VEE} - ${VBE}}{${params.RB}\\text{k} + (${beta} + 1) \\cdot ${params.RE}\\text{k}}`,
            result: `I_B = ${fmtE(Ib)} \\text{ A} = ${fmt(Ib * 1e6)} \\text{ µA}`,
        },
        {
            label: 'Emitter & Collector Currents',
            latex: 'I_E = (\\beta + 1) I_B \\quad \\text{and} \\quad I_C = \\beta I_B',
            substituted: `I_E = (${beta} + 1) \\cdot ${fmtE(Ib)}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}, \\quad I_C = ${fmt(Ic * 1e3)} \\text{ mA}`,
        },
        {
            label: 'Terminal Voltages (to Ground)',
            latex: 'V_C = 0\\text{ V}, \\quad V_E = -V_{EE} + I_E R_E, \\quad V_B = -I_B R_B',
            substituted: `V_E = -${VEE} + ${fmt(Ie * 1e3)}\\text{m} \\cdot ${params.RE}\\text{k}`,
            result: `V_C = 0\\text{ V}, \\quad V_E = ${fmt(Ve)}\\text{ V}, \\quad V_B = ${fmt(Vb)}\\text{ V}`,
        },
        {
            label: 'Collector-Emitter Voltage',
            latex: 'V_{CE} = V_C - V_E',
            substituted: `V_{CE} = 0 - (${fmt(Ve)})`,
            result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
        },
        {
            label: 'Saturation Current',
            latex: 'I_{C(sat)} = \\frac{V_{EE}}{R_E}',
            substituted: `I_{C(sat)} = \\frac{${VEE}}{${params.RE}\\text{k}}`,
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
