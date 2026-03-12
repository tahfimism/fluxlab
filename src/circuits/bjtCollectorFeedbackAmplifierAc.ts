/**
 * BJT Collector Feedback Amplifier Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCollectorFeedbackAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_collector_feedback_amplifier_ac',
    name: 'Collector Feedback Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier that introduces negative feedback from the collector directly back to the base to stabilize the gain, resulting in a predictable gain but significantly lower input impedance.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 10, min: 1, max: 40, step: 0.1 },
        { id: 'RF', type: 'resistor', label: 'R_F', unit: 'kΩ', value: 180, min: 10, max: 1000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.7, min: 0.1, max: 50, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 200, min: 10, max: 400, step: 1 },
        { id: 'ro', type: 'parameter', label: 'r_o', unit: 'kΩ', value: 40, min: 1, max: 200, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 5, min: 0.1, max: 100, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'The Collector Feedback configuration takes a portion of the output signal at the collector and feeds it back to the input at the base via the resistor $R_F$. Because the common-emitter configuration inherently has a $180^\\circ$ phase shift, this fed-back signal opposes the input signal. This opposition is known as "negative feedback" or "degenerative feedback" [1].'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'Applying the Superposition Theorem for small-signal analysis:\n\n1. **DC Sources Shorted:** The $V_{CC}$ supply is shorted to AC ground, placing the top of $R_C$ at ground.\n2. **Feedback Loop Remained:** $R_F$ remains connected directly between the collector (output) and base (input). This prevents us from simply analyzing the input and output as isolated loops.\n3. **Current Distribution:** The input current $I_i$ splits into the base current $I_b$ and the feedback current flowing through $R_F$ [1].'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** The negative feedback provides excellent stability. The voltage gain ($A_v$) and current gain ($A_i$) become highly predictable and less dependent on the transistor\'s internal $\\beta$ or temperature variations.\n\n**Disadvantages:** The primary tradeoff for this stability is a severe reduction in Input Impedance ($Z_i$). The feedback loop creates a low-resistance parallel path for the input signal, heavily loading down the preceding stage.'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RF', direction: 'increase', messages: ["Increases the resistance of RF.","According to Ohm's law, this will decrease the current through this branch if voltage is constant.","Increases the voltage drop across it for a given current, potentially altering the bias point."] },
    { paramId: 'RF', direction: 'decrease', messages: ["Decreases the resistance of RF.","According to Ohm's law, this will increase the current through this branch if voltage is constant.","Decreases the voltage drop across it for a given current."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'ro', direction: 'increase', messages: ["Increasing RO alters the circuit parameters based on its specific role."] },
    { paramId: 'ro', direction: 'decrease', messages: ["Decreasing RO alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE', direction: 'increase', messages: ["Models a higher forward voltage drop for the base-emitter junction.","Decreases the available voltage across the base resistor, reducing base current (Ib).","Shifts the Q-point slightly towards cutoff."] },
    { paramId: 'VBE', direction: 'decrease', messages: ["Models a lower forward voltage drop for the base-emitter junction (e.g. at higher temperatures).","Increases the available voltage across the base resistor, increasing base current (Ib).","Shifts the Q-point slightly towards saturation."] },
    { paramId: 'Vi', direction: 'increase', messages: ["Increases the amplitude of the input AC signal.","Results in a larger output voltage swing.","If increased beyond the linear region (headroom), the output waveform will experience clipping distortion."] },
    { paramId: 'Vi', direction: 'decrease', messages: ["Decreases the amplitude of the input AC signal.","Results in a smaller output voltage swing.","Maintains the transistor firmly within its linear active region."] },
    { paramId: 'freq', direction: 'increase', messages: ["Increases the operating frequency of the AC signal.","Capacitors act more like short circuits, which is ideal for mid-band operation.","If increased too much, parasitic capacitances (not modeled here) would start to reduce gain."] },
    { paramId: 'freq', direction: 'decrease', messages: ["Decreases the operating frequency of the AC signal.","Coupling and bypass capacitors present higher reactance.","If decreased below the lower cutoff frequency, the output signal will be heavily attenuated."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCollectorFeedbackAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RF = params.RF * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const beta = params.beta;
    const ro = params.ro * 1e3;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const Ib = (VCC - VBE) / (RF + beta * RC);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    // Exact Vce drop includes both Ic and Ib flowing through RC
    const Vce = VCC - (Ic + Ib) * RC;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie

    // Total Output Impedance (Zo)
    // Zo = RC || RF || ro
    const Zo = 1 / ((1 / RC) + (1 / RF) + (1 / ro));

    // Voltage Gain (Av)
    const Av = -Zo / re;

    // Total Input Impedance (Zi)
    // Derived via Miller Effect equivalent approximation
    const Zi = re / ((1 / beta) + (RC / (RC + RF)));

    // Current Gain (Ai)
    const Ai = -Av * (Zi / RC);

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Base Current ($I_B$)',
            latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_F + \\beta R_C}',
            substituted: `I_B = \\frac{${VCC} - ${VBE}}{${params.RF}\\text{k} + (${beta})${params.RC}\\text{k}}`,
            result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
            description: 'First, we establish the DC operating point. Notice that the feedback resistor $R_F$ is part of the DC bias loop. The collector resistor $R_C$ is reflected into the base circuit scaled by $\\beta$ because the current flowing through it is roughly $\\beta I_B$.'
        },
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) I_B',
            substituted: `I_E = (${beta} + 1) \\cdot ${fmt(Ib * 1e6)}\\text{ µA}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'The emitter current is required to calculate the intrinsic AC dynamic resistance of the forward-biased base-emitter junction.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'This translates the steady-state DC current into the dynamic AC resistance used in the small-signal model.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o = R_C || R_F || r_o',
            substituted: `Z_o = ${params.RC}\\text{k} || ${params.RF}\\text{k} || ${params.ro}\\text{k}`,
            result: `Z_o = ${fmt(Zo / 1000)} \\text{ k}\\Omega`,
            description: 'Looking back into the output terminal, we see the external collector resistor $R_C$ in parallel with the internal transistor resistance $r_o$ and the feedback path $R_F$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = -\\frac{R_C || R_F || r_o}{r_e} = -\\frac{Z_o}{r_e}',
            substituted: `A_v = -\\frac{${fmt(Zo / 1000)}\\text{k}}{${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'The voltage gain features the characteristic $180^\\circ$ phase inversion (indicated by the negative sign). The gain magnitude is determined by the ratio of the total equivalent output impedance to the internal dynamic emitter resistance.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = \\frac{r_e}{\\frac{1}{\\beta} + \\frac{R_C}{R_C + R_F}}',
            substituted: `Z_i = \\frac{${fmt(re)}}{\\frac{1}{${beta}} + \\frac{${params.RC}\\text{k}}{${params.RC}\\text{k} + ${params.RF}\\text{k}}}`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'Because $R_F$ connects the input and output, the input impedance is heavily reduced by the "Miller Effect". The effective resistance of $R_F$ seen at the input is divided by the voltage gain of the amplifier, leading to a drastically lower overall $Z_i$ compared to a fixed-bias circuit.'
        }
    ];

    // === AC WAVEFORM PLOT ===
    const period = 1 / freq;
    const t_max = 2 * period;
    const num_points = 100;

    const timePoints: number[] = [];
    const viPoints: number[] = [];
    const voPoints: number[] = [];

    for (let i = 0; i <= num_points; i++) {
        const t = (i / num_points) * t_max;
        timePoints.push(t);

        const vi_t = Vi_peak * Math.sin(2 * Math.PI * freq * t);
        // Negative Av means 180 deg phase shift naturally occurs
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000); // map back to mV for easier graph reading
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_feedback",
            title: "Oscilloscope: Stabilized Inverted Waveforms",
            xLabel: "Time (ms)",
            yLabel: "Voltage (mV)",
            data: [
                {
                    name: "Input (V_i)",
                    points: timePoints.map((t, i) => ({ x: t * 1000, y: viPoints[i] }))
                },
                {
                    name: "Output (V_o)",
                    points: timePoints.map((t, i) => ({ x: t * 1000, y: voPoints[i] }))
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
        },
        small_signal: {
            re: fmt(re),
            Zi: fmt(Zi),
            Zo: fmt(Zo),
            Av: fmt(Av),
            Ai: fmt(Ai)
        },
        frequency_response: [],
        ic_vce_curves: [],
        transient: [],
        xy_plots,
        derivation,
        // Strictly satisfying the updated guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};
