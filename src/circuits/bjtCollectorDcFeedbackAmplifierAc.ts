/**
 * BJT Collector DC Feedback Amplifier Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCollectorDcFeedbackAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_collector_dc_feedback_amplifier_ac',
    name: 'Collector DC Feedback Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier that uses a split collector feedback loop bypassed to ground, maintaining excellent DC bias stability while restoring high AC voltage gain.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 40, step: 0.1 },
        { id: 'RF1', type: 'resistor', label: 'R_{F1}', unit: 'kΩ', value: 120, min: 10, max: 1000, step: 1 },
        { id: 'RF2', type: 'resistor', label: 'R_{F2}', unit: 'kΩ', value: 68, min: 10, max: 1000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 3.3, min: 0.1, max: 50, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 140, min: 10, max: 400, step: 1 },
        { id: 'ro', type: 'parameter', label: 'r_o', unit: 'kΩ', value: 50, min: 1, max: 200, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 2, min: 0.1, max: 100, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
    analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'This configuration improves upon the standard Collector Feedback circuit. Instead of a single feedback resistor ($R_F$), the feedback path is split into two resistors ($R_{F1}$ and $R_{F2}$). Crucially, the midpoint between these two resistors is bypassed to ground using a capacitor ($C_3$). In the DC domain, the capacitor acts as an open circuit, meaning the total DC feedback resistance is simply $R_{F1} + R_{F2}$, providing the same excellent bias stability as the standard feedback configuration.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'The real magic happens in the AC domain. Applying the Superposition Theorem:\n\n1. **Midpoint Grounded:** The bypass capacitor $C_3$ acts as a short circuit to AC signals. This connects the midpoint between $R_{F1}$ and $R_{F2}$ directly to AC ground.\n2. **Feedback Loop Broken:** Because the midpoint is grounded, the AC signal can no longer travel from the collector back to the base. The negative feedback loop is completely broken.\n3. **Resistor Shunting:** $R_{F1}$ is now connected from the base to ground (in parallel with the transistor input). $R_{F2}$ is now connected from the collector to ground (in parallel with the output $R_C$ and $r_o$).'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** By eliminating the AC negative feedback, this circuit restores the full, high voltage gain ($A_v$) of a standard common-emitter amplifier, while keeping the transistor Q-point firmly locked in place by the active DC feedback.\n\n**Disadvantages:** It requires an extra resistor and an extra bypass capacitor. Furthermore, the input impedance ($Z_i$) is somewhat degraded because $R_{F1}$ acts as a parallel shunt path to ground at the input terminal.'
        }
    ],
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCollectorDcFeedbackAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RF1 = params.RF1 * 1e3; // kΩ → Ω
    const RF2 = params.RF2 * 1e3;
    const RC = params.RC * 1e3;
    const beta = params.beta;
    const ro = params.ro * 1e3;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const RF_total = RF1 + RF2;
    const Ib = (VCC - VBE) / (RF_total + beta * RC);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    const Vce = VCC - Ic * RC; // Standard approximation Ic' ≈ Ic

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie
    const Zb = beta * re;

    // Total Input Impedance: RF1 || Zb
    const Zi = (RF1 * Zb) / (RF1 + Zb);

    // Total Output Impedance: RC || RF2 || ro
    const R_out_parallel = (RC * RF2) / (RC + RF2);
    const Zo = (R_out_parallel * ro) / (R_out_parallel + ro);

    // Voltage Gain: Av = -Zo / re
    const Av = -Zo / re;

    // Current Gain: Ai = -Av * (Zi / RC)
    const Ai = -Av * (Zi / RC);

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Total Feedback Resistance ($R_F$)',
            latex: 'R_F = R_{F1} + R_{F2}',
            substituted: `R_F = ${params.RF1}\\text{k} + ${params.RF2}\\text{k}`,
            result: `R_F = ${fmt(RF_total / 1e3)} \\text{ k}\\Omega`,
            description: 'In the DC domain (steady-state), the bypass capacitor is an open circuit. Therefore, the total resistance providing DC feedback from the collector to the base is simply the series combination of both feedback resistors.'
        },
        {
            label: 'DC Base & Emitter Current ($I_B$, $I_E$)',
            latex: 'I_B = \\frac{V_{CC} - V_{BE}}{R_F + \\beta R_C}',
            substituted: `I_B = \\frac{${VCC} - ${VBE}}{${fmt(RF_total / 1e3)}\\text{k} + (${beta})${params.RC}\\text{k}}`,
            result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}, \\quad I_E \\approx \\beta I_B = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'The DC operating point is calculated identically to the standard Collector Feedback circuit. This extremely stable DC current will dictate the internal dynamic resistance of our transistor for the AC analysis.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The intrinsic AC resistance of the forward-biased base-emitter junction based on the newly stabilized DC emitter current.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_{F1} || \\beta r_e',
            substituted: `Z_i = ${params.RF1}\\text{k} || (${beta} \\cdot ${fmt(re)})`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'Because the midpoint of the feedback loop is grounded by the AC bypass capacitor, $R_{F1}$ acts as a resistor tied directly from the base to ground. This puts it in parallel with the transistor\'s internal base impedance ($\\beta r_e$). Notice that $R_{F2}$ does not affect the input side.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o = R_C || R_{F2} || r_o',
            substituted: `Z_o = ${params.RC}\\text{k} || ${params.RF2}\\text{k} || ${params.ro}\\text{k}`,
            result: `Z_o = ${fmt(Zo)} \\,\\Omega`,
            description: 'Looking into the collector terminal, the bypass capacitor grounds the other side of $R_{F2}$. Therefore, the AC output signal sees the physical collector load $R_C$, the second half of the feedback resistor $R_{F2}$, and the internal resistance $r_o$, all completely in parallel.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = -\\frac{R_C || R_{F2} || r_o}{r_e} = -\\frac{Z_o}{r_e}',
            substituted: `A_v = -\\frac{${fmt(Zo)}\\,\\Omega}{${fmt(re)}\\,\\Omega}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'By bypassing the AC feedback to ground, we have successfully broken the degenerative loop. The gain formula returns to the standard, un-feedbacked common-emitter format ($-Z_o/r_e$). The voltage amplification is massively higher than the standard unbypassed feedback circuit, while retaining the $180^\\circ$ phase inversion.'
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
        // Negative Av applies 180 deg phase shift naturally
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_dc_feedback",
            title: "Oscilloscope: High Gain Inverted Waveforms",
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
            RF_total: fmt(RF_total / 1e3),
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
        insights: [], // Strictly satisfying the updated required array from the guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};