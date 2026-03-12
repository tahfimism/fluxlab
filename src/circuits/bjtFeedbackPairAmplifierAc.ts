/**
 * BJT Feedback Pair Amplifier Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtFeedbackPairAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_feedback_pair_amplifier_ac',
    name: 'Feedback Pair Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier utilizing a complementary NPN-PNP feedback pair to provide massive compounded current gain and high input impedance with improved DC stability.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 18, min: 1, max: 50, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 2000, min: 100, max: 10000, step: 10 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 1.2, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta1', type: 'parameter', label: 'β_1 (NPN)', unit: '', value: 140, min: 10, max: 400, step: 1 },
        { id: 'beta2', type: 'parameter', label: 'β_2 (PNP)', unit: '', value: 180, min: 10, max: 400, step: 1 },
        { id: 'VBE1', type: 'parameter', label: 'V_{BE1}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'VBE2', type: 'parameter', label: 'V_{BE2}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 5, min: 1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'The Feedback Pair configuration (often compared to the Darlington pair) employs two complementary transistors (one NPN and one PNP). The input signal is applied to the base of the NPN transistor ($Q_1$). Its collector directly drives the base of the PNP transistor ($Q_2$). The collector of $Q_2$ is tied back to the emitter of $Q_1$, and this common node is tied to ground through the load resistor $R_C$.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: '1. **DC Sources Shorted:** The $V_{CC}$ supply is shorted to AC ground, grounding the top of $R_B$ and the emitter of $Q_2$.\n2. **Current Multiplication:** The AC base current of $Q_1$ is amplified by $\\beta_1$ to become the base current of $Q_2$, which is then amplified by $\\beta_2$ to become the final load current.\n3. **Equivalent Impedance:** The load resistor $R_C$ is reflected to the input multiplied by the product of both betas, creating an exceptionally large input impedance.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** Like the Darlington pair, it provides an enormous current gain ($\\beta_D = \\beta_1 \\beta_2$) and high input impedance. However, unlike the Darlington, the input signal only has to overcome a single base-emitter junction drop ($V_{BE1}$), making it slightly more efficient for low-voltage applications.\n\n**Disadvantages:** It cannot amplify voltage ($A_v \\approx 1$), serving strictly as a current buffer or impedance matching device.'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'beta1', direction: 'increase', messages: ["Increasing BETA1 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta1', direction: 'decrease', messages: ["Decreasing BETA1 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta2', direction: 'increase', messages: ["Increasing BETA2 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta2', direction: 'decrease', messages: ["Decreasing BETA2 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE1', direction: 'increase', messages: ["Increasing VBE1 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE1', direction: 'decrease', messages: ["Decreasing VBE1 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE2', direction: 'increase', messages: ["Increasing VBE2 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE2', direction: 'decrease', messages: ["Decreasing VBE2 alters the circuit parameters based on its specific role."] },
    { paramId: 'Vi', direction: 'increase', messages: ["Increases the amplitude of the input AC signal.","Results in a larger output voltage swing.","If increased beyond the linear region (headroom), the output waveform will experience clipping distortion."] },
    { paramId: 'Vi', direction: 'decrease', messages: ["Decreases the amplitude of the input AC signal.","Results in a smaller output voltage swing.","Maintains the transistor firmly within its linear active region."] },
    { paramId: 'freq', direction: 'increase', messages: ["Increases the operating frequency of the AC signal.","Capacitors act more like short circuits, which is ideal for mid-band operation.","If increased too much, parasitic capacitances (not modeled here) would start to reduce gain."] },
    { paramId: 'freq', direction: 'decrease', messages: ["Decreases the operating frequency of the AC signal.","Coupling and bypass capacitors present higher reactance.","If decreased below the lower cutoff frequency, the output signal will be heavily attenuated."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtFeedbackPairAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const beta1 = params.beta1;
    const beta2 = params.beta2;
    const VBE1 = params.VBE1;
    const VBE2 = params.VBE2;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const betaFB = beta1 * beta2;

    // Base current of Q1
    const Ib1 = (VCC - VBE1) / (RB + betaFB * RC);

    // Emitter current of Q1
    const Ie1 = beta1 * Ib1;

    // Collector current of Q2
    const Ic2 = beta2 * Ie1; // Ie1 is the base current of Q2

    // Current through RC
    const I_RC = Ie1 + Ic2; // I_RC ≈ beta1 * beta2 * Ib1

    const V_RC = I_RC * RC;
    const Vce2 = VCC - V_RC; // Vce of Q2 (PNP)

    // === AC SMALL SIGNAL PARAMETERS ===
    const re1 = 0.026 / Ie1;

    // Transistor Input Impedance (Zb)
    // Textbook approx: Zb ≈ beta1 * beta2 * RC
    const Zb = betaFB * RC;

    // Total Input Impedance: RB || Zb
    const Zi = (RB * Zb) / (RB + Zb);

    // Output Impedance: Zo ≈ re1 / beta2
    const Zo = re1 / beta2;

    // Voltage Gain: Av = RC / (RC + Zo)
    const Av = RC / (RC + Zo);

    // Current Gain: Ai ≈ betaFB * (RB / (RB + Zb))
    const Ai = betaFB * (RB / (RB + Zb));

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Feedback Pair Current Gain ($\\beta_{FB}$)',
            latex: '\\beta_{FB} = \\beta_1 \\cdot \\beta_2',
            substituted: `\\beta_{FB} = ${beta1} \\cdot ${beta2}`,
            result: `\\beta_{FB} = ${betaFB}`,
            description: 'The primary feature of the Feedback Pair is that the total current gain is the product of the NPN and PNP transistor gains, effectively creating a single super-transistor.'
        },
        {
            label: 'DC Input Base Current ($I_{B1}$)',
            latex: 'I_{B1} = \\frac{V_{CC} - V_{BE1}}{R_B + \\beta_{FB} R_C}',
            substituted: `I_{B1} = \\frac{${VCC} - ${VBE1}}{${params.RB}\\text{k} + (${betaFB})${params.RC}\\text{k}}`,
            result: `I_{B1} = ${fmt(Ib1 * 1e6)} \\text{ µA}`,
            description: 'Because the combined output current flows through $R_C$, that resistance is reflected back to the input loop multiplied by $\\beta_{FB}$. Notice that unlike a Darlington pair, we only subtract one $V_{BE}$ drop.'
        },
        {
            label: 'DC Output Load Current ($I_{RC}$)',
            latex: 'I_{RC} \\approx \\beta_{FB} I_{B1}',
            substituted: `I_{RC} = ${betaFB} \\cdot ${fmt(Ib1 * 1e6)}\\text{ µA}`,
            result: `I_{RC} = ${fmt(I_RC * 1e3)} \\text{ mA}`,
            description: 'This is the massive compounded current flowing through the load resistor $R_C$, dominated by the collector current of the PNP transistor $Q_2$.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b \\approx \\beta_{FB} R_C',
            substituted: `Z_b = ${betaFB} \\cdot ${params.RC}\\text{k}`,
            result: `Z_b = ${fmt(Zb / 1e6)} \\text{ M}\\Omega`,
            description: 'Looking directly into the base of $Q_1$, the input signal sees the load resistor $R_C$ multiplied by the massive feedback current gain. This results in an exceptionally high impedance, preventing signal loading.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_B || Z_b',
            substituted: `Z_i = ${params.RB}\\text{k} || ${fmt(Zb / 1000)}\\text{k}`,
            result: `Z_i = ${fmt(Zi / 1e3)} \\text{ k}\\Omega`,
            description: 'The overall input impedance $Z_i$ must account for the biasing resistor $R_B$. Because $Z_b$ is so incredibly large, $R_B$ almost entirely dictates the final input impedance of the circuit.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v \\approx \\frac{R_C}{R_C + Z_o} \\approx 1',
            substituted: `A_v \\approx \\frac{${params.RC}\\text{k}}{${params.RC}\\text{k} + ${fmt(Zo)}\\,\\Omega}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'Similar to an emitter-follower, the output voltage taken across $R_C$ is perfectly in-phase with the input and evaluates to just slightly less than 1. The feedback pair acts as a highly efficient current buffer.'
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
        // Positive Av means they are perfectly in phase
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_feedback_pair",
            title: "Oscilloscope: In-Phase Voltage Buffer",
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
            betaFB: fmt(betaFB),
            Ib1: fmt(Ib1 * 1e6),
            Ie1: fmt(Ie1 * 1e3),
            Ic2: fmt(Ic2 * 1e3),
            I_RC: fmt(I_RC * 1e3),
            Vce2: fmt(Vce2),
        },
        small_signal: {
            re1: fmt(re1),
            Zb: fmt(Zb),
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
        operating_point: { Vce: fmt(Vce2), Ic: fmt(Ic2 * 1e3) },
    };
};