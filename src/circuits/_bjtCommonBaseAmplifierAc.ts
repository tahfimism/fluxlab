/**
 * BJT Common-Base Amplifier Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCommonBaseAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_common_base_amplifier_ac',
    name: 'Common-Base Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier where the base is grounded, providing high voltage gain without a phase shift, but characterized by a very low input impedance.',
    components: [
        { id: 'VEE', type: 'voltage_source', label: 'V_{EE}', unit: 'V', value: 4, min: 1, max: 30, step: 0.1 },
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 10, min: 1, max: 30, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.2, min: 0.1, max: 20, step: 0.1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.4, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 10, max: 300, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 5, min: 1, max: 100, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'In the Common-Base (CB) amplifier configuration, the AC input signal is applied to the emitter terminal, and the output is taken from the collector. The base terminal is tied directly to ground, acting as the common reference point for both input and output. It provides a significant positive voltage gain (meaning the output is in-phase with the input) and a current gain slightly less than 1 ($\\alpha \\approx 1$).'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'Applying the Superposition Theorem for small-signal analysis:\n\n1. **DC Sources Shorted:** Both $V_{EE}$ and $V_{CC}$ are replaced by short circuits to ground.\n2. **Base Grounded:** Because the base is already at DC ground, it remains at AC ground. \n3. **Looking into the Emitter:** Because the input is at the emitter, the AC signal is directly driving the dynamic junction resistance $r_e$. Unlike common-emitter circuits, $r_e$ is NOT multiplied by $\\beta$.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** It has a vastly superior high-frequency response compared to the Common-Emitter configuration because it does not suffer from the Miller capacitance effect. The grounded base isolates the input and output.\n\n**Disadvantages:** It possesses an incredibly low input impedance ($Z_i \\approx r_e$, usually just a few ohms). This can heavily load down the preceding source, causing a massive drop in the actual signal delivered to the amplifier unless driven by a low-impedance source.'
        }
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
    { paramId: 'VBE', direction: 'decrease', messages: ["Models a lower forward voltage drop for the base-emitter junction (e.g. at higher temperatures).","Increases the available voltage across the base resistor, increasing base current (Ib).","Shifts the Q-point slightly towards saturation."] },
    { paramId: 'Vi', direction: 'increase', messages: ["Increases the amplitude of the input AC signal.","Results in a larger output voltage swing.","If increased beyond the linear region (headroom), the output waveform will experience clipping distortion."] },
    { paramId: 'Vi', direction: 'decrease', messages: ["Decreases the amplitude of the input AC signal.","Results in a smaller output voltage swing.","Maintains the transistor firmly within its linear active region."] },
    { paramId: 'freq', direction: 'increase', messages: ["Increases the operating frequency of the AC signal.","Capacitors act more like short circuits, which is ideal for mid-band operation.","If increased too much, parasitic capacitances (not modeled here) would start to reduce gain."] },
    { paramId: 'freq', direction: 'decrease', messages: ["Decreases the operating frequency of the AC signal.","Coupling and bypass capacitors present higher reactance.","If decreased below the lower cutoff frequency, the output signal will be heavily attenuated."] }
  ]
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
    const Vce = Vc - Ve;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie

    // Total Input Impedance: RE || re
    const Zi = (RE * re) / (RE + re);

    // Total Output Impedance: RC (ignoring ro as is standard for basic CB)
    const Zo = RC;

    // Voltage Gain: Av = RC / re
    const Av = RC / re;

    // Current Gain: Ai ≈ -1 (Current entering emitter, leaving collector)
    const Ai = -alpha;

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = \\frac{V_{EE} - V_{BE}}{R_E}',
            substituted: `I_E = \\frac{${VEE} - ${VBE}}{${params.RE}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'Because the base is grounded, the emitter supply $V_{EE}$ and emitter resistor $R_E$ entirely dictate the DC quiescent current flowing through the device.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The intrinsic AC resistance of the diode junction. This value is critical because in a common-base circuit, the input signal drives this small resistance directly without the buffering effect of $\\beta$.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_E || r_e \\approx r_e',
            substituted: `Z_i = ${params.RE}\\text{k} || ${fmt(re)}`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'When $V_{EE}$ is shorted to AC ground, $R_E$ sits in parallel with the transistor\'s internal $r_e$. Because $R_E \\gg r_e$, the total input impedance is almost exactly $r_e$. This extremely low value is the primary defining characteristic of the common-base configuration.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o \\approx R_C',
            substituted: `Z_o = ${params.RC}\\text{k}`,
            result: `Z_o = ${fmt(Zo / 1000)} \\text{ k}\\Omega`,
            description: 'Looking into the collector terminal with the input source set to zero, the output impedance is determined predominantly by the physical collector resistor $R_C$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = \\frac{R_C}{r_e}',
            substituted: `A_v = \\frac{${params.RC}\\text{k}}{${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'The voltage gain equation is almost identical to the common-emitter configuration, but notably lacks the negative sign. A common-base amplifier does not invert the signal phase.'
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
        // Positive Av means in-phase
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
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};