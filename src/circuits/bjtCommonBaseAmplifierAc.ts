/**
 * BJT Common-Base Amplifier Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCommonBaseAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_common_base_amplifier_ac',
    name: 'Common-Base Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier where the base is grounded, providing high voltage gain without a phase shift, but characterized by a remarkably low input impedance.',
    components: [
        { id: 'VEE', type: 'voltage_source', label: 'V_{EE}', unit: 'V', value: 4, min: 1, max: 30, step: 0.1 },
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 10, min: 1, max: 30, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.2, min: 0.1, max: 20, step: 0.1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.4, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 10, max: 300, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 2, min: 0.1, max: 100, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
    analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'In the Common-Base (CB) amplifier configuration, the AC input signal is applied directly to the emitter terminal, and the amplified output is taken from the collector. The base terminal is tied directly to ground, acting as the common reference point for both the input and output loops. It provides significant voltage amplification and does not invert the phase of the signal.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'Applying the Superposition Theorem for small-signal analysis:\n\n1. **DC Sources Shorted:** Both the emitter supply ($V_{EE}$) and collector supply ($V_{CC}$) are replaced by short circuits to ground.\n2. **Base Grounded:** Because the base is already tied to DC ground, it firmly remains at AC ground. \n3. **Looking into the Emitter:** Unlike the common-emitter circuit where the input looks into the base and sees $\\beta r_e$, the common-base input looks directly into the emitter. Therefore, the AC signal directly drives the dynamic junction resistance $r_e$ without any $\\beta$ multiplication.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** It has a vastly superior high-frequency response compared to the Common-Emitter configuration because the grounded base isolates the input from the output, virtually eliminating the Miller capacitance effect.\n\n**Disadvantages:** It possesses an incredibly low input impedance ($Z_i \\approx r_e$, typically just a few ohms). This can heavily load down the preceding signal source, causing a massive drop in the actual signal delivered to the amplifier unless it is driven by a very low-impedance source.'
        }
    ],
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCommonBaseAmplifierAcSolver: SolverFn = (params, options) => {
    const VEE = params.VEE;
    const VCC = params.VCC;
    const RE = params.RE * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const Ie = (VEE - VBE) / RE;
    const alpha = beta / (beta + 1);
    const Ic = alpha * Ie;
    const Ib = Ie / (beta + 1);

    const Vc = VCC - Ic * RC;
    const Ve = -VBE;
    const Vb = 0;
    const Vce = Vc - Ve;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie

    // Total Input Impedance: RE || re
    const Zi = (RE * re) / (RE + re);

    // Total Output Impedance: RC 
    // (Internal ro is generally ignored in standard CB analysis as it sits parallel to RC but is usually massively larger)
    const Zo = RC;

    // Voltage Gain: Av = Zo / re  (Positive, meaning in-phase)
    const Av = Zo / re;

    // Current Gain: Ai ≈ alpha ≈ 1 
    // The current entering the emitter is roughly equal to the current leaving the collector
    const Ai = alpha;

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = \\frac{V_{EE} - V_{BE}}{R_E}',
            substituted: `I_E = \\frac{${VEE} - ${VBE}}{${params.RE}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'Because the base is strictly grounded, the emitter supply $V_{EE}$ and emitter resistor $R_E$ entirely dictate the DC quiescent current flowing through the device. We must find $I_E$ to determine the dynamic resistance of the transistor.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The intrinsic AC resistance of the diode junction. This extremely small value is a critical defining factor for the common-base configuration because the input signal directly drives this resistance without the buffering effect of $\\beta$.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_E || r_e \\approx r_e',
            substituted: `Z_i = ${params.RE}\\text{k} || ${fmt(re)}`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'When the DC supply $V_{EE}$ is shorted to AC ground, $R_E$ sits in parallel with the transistor\'s internal $r_e$. Because $R_E$ is usually in the kilo-ohm range and $r_e$ is merely a few ohms ($R_E \\gg r_e$), the total input impedance is almost exactly $r_e$. This ultra-low input impedance is the hallmark of the common-base amplifier.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o \\approx R_C',
            substituted: `Z_o = ${params.RC}\\text{k}`,
            result: `Z_o = ${fmt(Zo / 1000)} \\text{ k}\\Omega`,
            description: 'Looking back into the collector terminal (with the input source set to zero), the output impedance is determined predominantly by the physical collector resistor $R_C$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = \\frac{R_C || r_o}{r_e} \\approx \\frac{R_C}{r_e}',
            substituted: `A_v = \\frac{${params.RC}\\text{k}}{${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'The voltage gain equation magnitude is identical to the standard common-emitter amplifier. However, it notably lacks the negative sign. A common-base amplifier does not invert the signal phase; the output voltage swings perfectly in-phase with the input.'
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
        // Positive Av means the output is in-phase
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_cb",
            title: "Oscilloscope: In-Phase Voltage Amplification",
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
            Vb: fmt(Vb),
            Ve: fmt(Ve),
            Vc: fmt(Vc),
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