/**
 * BJT Emitter-Follower Reverse Design (Zi)
 * Chapter 5: BJT AC Analysis (Synthesis)
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtEmitterFollowerReverseDesignZiTemplate: CircuitTemplate = {
    circuit_id: 'bjt_emitter_follower_reverse_design_zi',
    name: 'Emitter-Follower (Reverse Design Z_i)',
    category: 'ac_analysis',
    description: 'Input your Target Input Impedance (Zi), and the solver works backward to determine the exact Base Resistor (RB) required to achieve it, demonstrating impedance matching limits.',
    components: [
        { id: 'Zi_target', type: 'parameter', label: 'Z_i (Target)', unit: 'kΩ', value: 50, min: 1, max: 1000, step: 1 },
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 3.3, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 10, max: 300, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 10, min: 1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Impedance Matching Synthesis',
            content: 'The Emitter-Follower (Common-Collector) amplifier is primarily used as a buffer to prevent a low-impedance load from dragging down a high-impedance signal source. Therefore, designing this circuit usually revolves around hitting a specific Target Input Impedance ($Z_i$).'
        },
        {
            title: 'The Synthesis Math',
            content: 'The total input impedance is the parallel combination of the biasing resistor and the transistor base impedance: $Z_i = R_B || Z_b$. By rearranging this parallel resistance formula, we can isolate $R_B$: $R_B = \\frac{Z_i \\cdot Z_b}{Z_b - Z_i}$. Since $Z_b \\approx (\\beta + 1)R_E$, we can estimate $Z_b$ immediately and solve for the required $R_B$.'
        },
        {
            title: 'The Physical Limitation',
            content: 'Looking closely at the $R_B$ synthesis formula, if the target $Z_i$ is greater than or equal to $Z_b$, the denominator becomes zero or negative! Physically, this means it is impossible to achieve an input impedance higher than the transistor\'s internal $Z_b$. If your target $Z_i$ exceeds $(\\beta + 1)R_E$, you must choose a transistor with a higher $\\beta$ or use a Darlington Pair.'
        }
    ],
  insights: [
    { paramId: 'Zi_target', direction: 'increase', messages: ["Increasing ZI_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Zi_target', direction: 'decrease', messages: ["Decreasing ZI_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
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

export const bjtEmitterFollowerReverseDesignZiSolver: SolverFn = (params, options) => {
    let Zi_target = params.Zi_target * 1e3; // kΩ → Ω
    const VCC = params.VCC;
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === STEP 1: APPROXIMATE Zb ===
    // To find RB without a recursive loop, we must approximate Zb first.
    // Zb = beta * re + (beta + 1) * RE. Since RE >> re, we approximate Zb.
    const Zb_approx = (beta + 1) * RE;

    // === STEP 2: CHECK PHYSICAL CONSTRAINTS ===
    // Zi cannot be greater than Zb_approx. If it is, the requested impedance is impossible.
    let is_clamped = false;
    if (Zi_target >= Zb_approx) {
        // Clamp to 99% of the maximum theoretical limit to prevent negative resistors
        Zi_target = Zb_approx * 0.99;
        is_clamped = true;
    }

    // === STEP 3: SYNTHESIZE REQUIRED RB ===
    // Zi = (RB * Zb) / (RB + Zb)  =>  RB = (Zi * Zb) / (Zb - Zi)
    const RB = (Zi_target * Zb_approx) / (Zb_approx - Zi_target);

    // === STEP 4: FORWARD ANALYSIS WITH SYNTHESIZED RB ===
    const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
    const Ie = (beta + 1) * Ib;
    const Ic = beta * Ib;

    const Ve = Ie * RE;
    const Vce = VCC - Ve;

    const re = 0.026 / Ie;

    // Exact Zb now that we have re
    const Zb_exact = beta * re + (beta + 1) * RE;

    // Exact Zi verification
    const Zi_actual = (RB * Zb_exact) / (RB + Zb_exact);

    const Zo = (re * RE) / (re + RE);
    const Av = RE / (re + RE);
    const Ai = Av * (Zi_actual / RE);

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Transistor Impedance Limit ($Z_b$)',
            latex: 'Z_b \\approx (\\beta + 1)R_E',
            substituted: `Z_b \\approx (${beta} + 1)(${params.RE}\\text{k})`,
            result: `Z_b \\approx ${fmt(Zb_approx / 1e3)} \\text{ k}\\Omega`,
            description: 'Before calculating $R_B$, we must determine the absolute maximum input impedance the transistor can provide. This establishes the theoretical ceiling for our circuit. Since $R_E$ is much larger than $r_e$, we can ignore $r_e$ for this initial approximation.'
        },
        {
            label: 'Required Base Resistor ($R_B$)',
            latex: 'R_B = \\frac{Z_{i(target)} \\cdot Z_b}{Z_b - Z_{i(target)}}',
            substituted: `R_B = \\frac{(${fmt(Zi_target / 1e3)}\\text{k})(${fmt(Zb_approx / 1e3)}\\text{k})}{${fmt(Zb_approx / 1e3)}\\text{k} - ${fmt(Zi_target / 1e3)}\\text{k}}`,
            result: `R_B = ${fmt(RB / 1e3)} \\text{ k}\\Omega ${is_clamped ? '\\text{ (Target Clamped)}' : ''}`,
            description: is_clamped
                ? 'The requested Target $Z_i$ was physically impossible because it exceeded the transistor\'s maximum $Z_b$. The target was automatically clamped to 99% of $Z_b$, resulting in a very high $R_B$ requirement.'
                : 'By rearranging the parallel resistance formula ($Z_i = R_B || Z_b$), we synthesize the exact physical biasing resistor required to drag the total input impedance down to our specific target.'
        },
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{V_{CC} - V_{BE}}{R_B + (\\beta + 1)R_E}',
            substituted: `I_E = (${beta} + 1) \\frac{${VCC} - ${VBE}}{${fmt(RB / 1e3)}\\text{k} + (${beta} + 1)${params.RE}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'Using the newly synthesized $R_B$, we run a standard forward DC analysis to find the operating point.'
        },
        {
            label: 'Exact Transistor Impedance ($Z_{b(exact)}$)',
            latex: 'Z_b = \\beta r_e + (\\beta + 1)R_E',
            substituted: `Z_b = ${beta}(${fmt(re)}\\,\\Omega) + (${beta} + 1)(${params.RE}\\text{k}\\Omega)`,
            result: `Z_b = ${fmt(Zb_exact / 1e3)} \\text{ k}\\Omega`,
            description: 'Now that we have the exact DC current, we can calculate $r_e$ ($26\\text{mV}/I_E$) and find the precise, non-approximated impedance looking into the base.'
        },
        {
            label: 'Actual Input Impedance ($Z_i$)',
            latex: 'Z_{i(actual)} = R_B || Z_{b(exact)}',
            substituted: `Z_{i(actual)} = ${fmt(RB / 1e3)}\\text{k} || ${fmt(Zb_exact / 1e3)}\\text{k}`,
            result: `Z_{i(actual)} = ${fmt(Zi_actual / 1e3)} \\text{ k}\\Omega`,
            description: 'Finally, we place our synthesized $R_B$ in parallel with the exact $Z_b$ to verify our results. It should perfectly match the Target $Z_i$ requested!'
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
        // Av is positive for emitter-follower
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_reverse_ef",
            title: "Oscilloscope: Buffer Voltage Tracking",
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
            RB_Required: fmt(RB / 1e3),
            re: fmt(re),
            Zb_Max: fmt(Zb_approx / 1e3),
            Zi_Target: params.Zi_target,
            Zi_Actual: fmt(Zi_actual / 1e3),
            Zo: fmt(Zo),
            Av: fmt(Av)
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