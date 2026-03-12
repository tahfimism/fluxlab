/**
 * BJT Common-Emitter Split-Emitter Reverse Design (AC)
 * Chapter 5: BJT AC Analysis (Synthesis)
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeVoltageDividerSplitReReverseDesignAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_voltage_divider_split_re_reverse_design_ac',
    name: 'CE Split-Emitter (Reverse Design Av)',
    category: 'ac_analysis',
    description: 'Input your target AC voltage gain and DC bias parameters, and the solver works backward to synthesize all five physical resistors (R1, R2, RC, RE1, RE2) for a fully stabilized split-emitter amplifier.',
    components: [
        { id: 'Av_target', type: 'parameter', label: '|A_v| (Target)', unit: '', value: 20, min: 1, max: 200, step: 1 },
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 20, min: 5, max: 50, step: 0.1 },
        { id: 'ICQ', type: 'parameter', label: 'I_{CQ} (Target)', unit: 'mA', value: 2, min: 0.1, max: 20, step: 0.1 },
        { id: 'VE', type: 'parameter', label: 'V_E (Target)', unit: 'V', value: 2, min: 0.5, max: 10, step: 0.1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 4.7, min: 0.1, max: 50, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 150, min: 10, max: 400, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 10, min: 0.1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'The Dual Design Dilemma',
            content: 'When designing an amplifier, we have two distinct goals: DC stability and AC gain. A large emitter resistor ($R_E$) provides excellent DC bias stability against temperature variations. However, if left unbypassed, it drastically reduces the AC voltage gain. If fully bypassed with a capacitor, the gain becomes extremely high but highly unpredictable because it relies entirely on the internal dynamic resistance ($r_e$).'
        },
        {
            title: 'The Split-Emitter Solution',
            content: 'To satisfy both conditions, we split the required DC emitter resistance into two separate series resistors: $R_{E1}$ and $R_{E2}$. We leave $R_{E1}$ unbypassed so it remains in the AC equivalent circuit to precisely set our target gain. We place a bypass capacitor across $R_{E2}$ so it shorts to ground in the AC domain, removing its degenerative effect while retaining its resistance for the DC bias loop.'
        },
        {
            title: 'Synthesis Methodology',
            content: '1. Use the target $V_E$ and $I_{CQ}$ to find the total required DC emitter resistance ($R_{E(total)}$).\n2. Calculate $r_e$ from $I_{CQ}$.\n3. Use the target gain $|A_v| = R_C / (r_e + R_{E1})$ to mathematically isolate and solve for the unbypassed $R_{E1}$.\n4. Subtract $R_{E1}$ from $R_{E(total)}$ to find the bypassed $R_{E2}$.\n5. Use the $\\beta R_E \\ge 10R_2$ rule of thumb to synthesize the optimal voltage-divider biasing resistors ($R_1$ and $R_2$).'
        }
    ],
  insights: [
    { paramId: 'Av_target', direction: 'increase', messages: ["Increasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Av_target', direction: 'decrease', messages: ["Decreasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'ICQ', direction: 'increase', messages: ["Increasing ICQ alters the circuit parameters based on its specific role."] },
    { paramId: 'ICQ', direction: 'decrease', messages: ["Decreasing ICQ alters the circuit parameters based on its specific role."] },
    { paramId: 'VE', direction: 'increase', messages: ["Increasing VE alters the circuit parameters based on its specific role."] },
    { paramId: 'VE', direction: 'decrease', messages: ["Decreasing VE alters the circuit parameters based on its specific role."] },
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

export const bjtCeVoltageDividerSplitReReverseDesignAcSolver: SolverFn = (params, options) => {
    const Av_target = params.Av_target;
    const VCC = params.VCC;
    const ICQ = params.ICQ / 1000; // mA → A
    const VE = params.VE;
    const RC = params.RC * 1e3; // kΩ → Ω
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === STEP 1: TOTAL DC EMITTER RESISTANCE ===
    // IE ≈ ICQ
    const Ie = ICQ;
    const RE_total = VE / Ie;

    // === STEP 2: DYNAMIC RESISTANCE ===
    const re = 0.026 / Ie;

    // === STEP 3: AC AC GAIN TARGETING (SPLIT RE) ===
    // Target |Av| = RC / (re + RE1)  =>  RE1 = (RC / |Av|) - re
    let RE1 = (RC / Av_target) - re;
    let RE2 = 0;
    let is_clamped_high = false;
    let is_clamped_low = false;

    // Physical constraints check
    if (RE1 <= 0) {
        // Gain target is higher than physically possible with this RC. Fully bypass.
        RE1 = 0;
        RE2 = RE_total;
        is_clamped_high = true;
    } else if (RE1 >= RE_total) {
        // Gain target is so low that the total DC RE isn't enough to swamp it. 
        // We must leave the entire RE unbypassed.
        RE1 = RE_total;
        RE2 = 0;
        is_clamped_low = true;
    } else {
        // Normal split
        RE2 = RE_total - RE1;
    }

    const Av_actual = RC / (re + RE1);

    // === STEP 4: VOLTAGE DIVIDER SYNTHESIS ===
    // Firm voltage divider design rule: beta * RE_total >= 10 * R2
    const R2 = (beta * RE_total) / 10;
    const VB = VE + VBE;
    // VB = VCC * R2 / (R1 + R2)  =>  R1 = R2 * (VCC - VB) / VB
    const R1 = R2 * (VCC - VB) / VB;

    // === STEP 5: REMAINING AC PARAMETERS ===
    const Zb = beta * (re + RE1);
    // Total Input Impedance: R1 || R2 || Zb
    const R_prime = (R1 * R2) / (R1 + R2);
    const Zi = (R_prime * Zb) / (R_prime + Zb);
    const Zo = RC;

    // Current Gain: Ai = - Av * (Zi / RC)
    const Ai = Av_actual * (Zi / RC);

    const Vo_peak = Av_actual * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Total DC Emitter Resistance ($R_{E(total)}$)',
            latex: 'R_{E(total)} = \\frac{V_E}{I_E} \\approx \\frac{V_E}{I_{CQ}}',
            substituted: `R_{E(total)} = \\frac{${VE}\\text{ V}}{${fmt(ICQ * 1000)}\\text{ mA}}`,
            result: `R_{E(total)} = ${fmt(RE_total)} \\,\\Omega`,
            description: 'First, we establish the total physical resistance required between the emitter and ground to satisfy the user\'s DC bias target ($V_E$ and $I_{CQ}$).'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(ICQ * 1000)}\\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'We find the intrinsic AC resistance of the diode junction based on our target quiescent current.'
        },
        {
            label: 'Unbypassed AC Swamping Resistor ($R_{E1}$)',
            latex: 'R_{E1} = \\frac{R_C}{|A_v|} - r_e',
            substituted: `R_{E1} = \\frac{${RC}}{${Av_target}} - ${fmt(re)}`,
            result: `R_{E1} = ${fmt(RE1)} \\,\\Omega ${is_clamped_high ? '\\text{ (Clamped to 0)}' : is_clamped_low ? '\\text{ (Clamped to } R_{E(total)})' : ''}`,
            description: is_clamped_high
                ? 'The requested gain is higher than the theoretical maximum for this $R_C$ and $I_{CQ}$. We must fully bypass the emitter ($R_{E1} = 0\\Omega$) to get as close as possible.'
                : is_clamped_low
                    ? 'The requested gain is so low that even leaving the entire $R_E$ unbypassed is not enough to drop the gain that far. Set $R_{E1} = R_{E(total)}$.'
                    : 'By rearranging the AC voltage gain approximation formula, we solve precisely for the physical unbypassed resistance required to "swamp" the gain down to our exact target.'
        },
        {
            label: 'Bypassed DC Bias Resistor ($R_{E2}$)',
            latex: 'R_{E2} = R_{E(total)} - R_{E1}',
            substituted: `R_{E2} = ${fmt(RE_total)} - ${fmt(RE1)}`,
            result: `R_{E2} = ${fmt(RE2)} \\,\\Omega`,
            description: 'The remainder of the required DC resistance is assigned to $R_{E2}$. By placing a capacitor in parallel with $R_{E2}$, we ensure it provides zero ohms of resistance in the AC domain, completely separating our DC and AC design parameters.'
        },
        {
            label: 'Biasing Resistor Synthesis ($R_2$)',
            latex: 'R_2 \le \\frac{\\beta R_{E(total)}}{10}',
            substituted: `R_2 = \\frac{${beta} \\cdot ${fmt(RE_total)}}{10}`,
            result: `R_2 = ${fmt(R2 / 1000)} \\text{ k}\\Omega`,
            description: 'To guarantee that the voltage divider is "firm" (meaning the base current does not drag down the bias voltage), we employ the standard engineering design rule of thumb: set $R_2$ to exactly one-tenth of the transistor\'s reflected DC impedance.'
        },
        {
            label: 'Biasing Resistor Synthesis ($R_1$)',
            latex: 'R_1 = \\frac{R_2(V_{CC} - V_B)}{V_B}, \\quad V_B = V_E + V_{BE}',
            substituted: `R_1 = \\frac{${fmt(R2 / 1000)}\\text{k}(${VCC} - ${fmt(VB)})}{${fmt(VB)}}`,
            result: `R_1 = ${fmt(R1 / 1000)} \\text{ k}\\Omega`,
            description: 'With the base voltage $V_B$ locked in by $V_E$, and $R_2$ determined by the stability criteria, we use the standard voltage divider equation backward to solve for the final physical component, $R_1$.'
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
        // Note: Av_actual is magnitude, CE shifts by 180 degrees mathematically
        const vo_t = -Av_actual * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_split_re",
            title: `Oscilloscope: Split-Emitter Synthesized Gain (Av = -${fmt(Av_actual)})`,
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
            VE: fmt(VE),
            VB: fmt(VB),
            Ie_Target: fmt(ICQ * 1e3),
            R1_Required: fmt(R1 / 1e3),
            R2_Required: fmt(R2 / 1e3),
        },
        small_signal: {
            RE1_Unbypassed: fmt(RE1),
            RE2_Bypassed: fmt(RE2),
            re: fmt(re),
            Zb: fmt(Zb),
            Zi: fmt(Zi),
            Zo: fmt(Zo),
            Av_Target: -Av_target,
            Av_Actual: -fmt(Av_actual),
            Ai: fmt(Ai)
        },
        frequency_response: [],
        ic_vce_curves: [],
        transient: [],
        xy_plots,
        derivation,
        // Strictly satisfying the updated required array from the guide
        operating_point: { Vce: fmt(VCC - (ICQ * RC) - VE), Ic: fmt(ICQ * 1e3) },
    };
};