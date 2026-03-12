/**
 * BJT Collector Feedback Reverse Design (Dual-Parameter Synthesis)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCollectorFeedbackReverseDesignAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_collector_feedback_reverse_design_ac',
    name: 'Collector Feedback (Reverse Design Av & Ai)',
    category: 'ac_analysis',
    description: 'Input both a target Voltage Gain and Current Gain, and the solver algebraically synthesizes the exact Collector Resistor, Feedback Resistor, and Supply Voltage required.',
    components: [
        { id: 'Av_target', type: 'parameter', label: '|A_v| (Target)', unit: '', value: 160, min: 10, max: 300, step: 1 },
        { id: 'Ai_target', type: 'parameter', label: '|A_i| (Target)', unit: '', value: 19, min: 1, max: 200, step: 1 },
        { id: 'ICQ', type: 'parameter', label: 'I_{CQ} (Target)', unit: 'mA', value: 2.5, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 200, min: 10, max: 400, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 5, min: 0.1, max: 100, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Dual-Parameter Synthesis',
            content: 'In standard fixed-bias or voltage-divider configurations, setting a specific Voltage Gain ($A_v$) completely dictates the ratio of your input/output resistors, meaning you have no control over the resulting Current Gain ($A_i$). Because the Collector Feedback configuration routes a resistor ($R_F$) from output to input, we can algebraically manipulate both parameters to solve for exactly two unknowns simultaneously.'
        },
        {
            title: 'The Synthesis Math',
            content: 'The small-signal voltage gain is dictated almost entirely by the collector resistor: $|A_v| \\approx R_C / r_e$. The current gain is dictated by the ratio of the feedback loop to the collector load: $|A_i| \\approx \\beta R_F / (R_F + \\beta R_C)$. By establishing our DC target $I_{CQ}$ first, we find $r_e$. We then solve the $A_v$ equation for $R_C$. Once $R_C$ is known, we substitute it into the $A_i$ equation to find $R_F$. Finally, we use the DC loop equation backward to synthesize the exact supply voltage ($V_{CC}$) required to power it.'
        },
        {
            title: 'The Physical Limits',
            content: '1. **The Beta Limit:** Looking at the current gain formula, $|A_i|$ can never mathematically exceed the transistor\'s $\\beta$. If you request an $|A_i| \\ge \\beta$, the required $R_F$ would be negative. The solver will clamp impossible requests.\n2. **Saturation Immunity:** Because $V_{CE} = V_{BE} + I_B R_F$, as long as $R_F > 0$, $V_{CE}$ will always be greater than $V_{BE}$ (0.7V). This configuration inherently protects itself from ever entering hard DC saturation!'
        }
    ],
  insights: [
    { paramId: 'Av_target', direction: 'increase', messages: ["Increasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Av_target', direction: 'decrease', messages: ["Decreasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Ai_target', direction: 'increase', messages: ["Increasing AI_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Ai_target', direction: 'decrease', messages: ["Decreasing AI_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'ICQ', direction: 'increase', messages: ["Increasing ICQ alters the circuit parameters based on its specific role."] },
    { paramId: 'ICQ', direction: 'decrease', messages: ["Decreasing ICQ alters the circuit parameters based on its specific role."] },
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

export const bjtCollectorFeedbackReverseDesignAcSolver: SolverFn = (params, options) => {
    const Av_target = params.Av_target;
    let Ai_target = params.Ai_target;
    const ICQ = params.ICQ / 1000; // mA → A
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === STEP 1: PHYSICAL CONSTRAINTS CHECK ===
    let is_clamped = false;
    if (Ai_target >= beta) {
        // Ai can never exceed beta. Clamp to 95% of beta to allow a solvable positive RF
        Ai_target = beta * 0.95;
        is_clamped = true;
    }

    // === STEP 2: DYNAMIC RESISTANCE ===
    const alpha = beta / (beta + 1);
    const Ie = ICQ / alpha; // Exact Ie based on targeted Ic
    const re = 0.026 / Ie;

    // === STEP 3: AC VOLTAGE GAIN TARGETING (RC) ===
    // |Av| = RC / re  =>  RC = |Av| * re
    const RC = Av_target * re;

    // === STEP 4: AC CURRENT GAIN TARGETING (RF) ===
    // |Ai| = (beta * RF) / (RF + beta * RC)
    // Rearranging for RF: RF = (|Ai| * beta * RC) / (beta - |Ai|)
    const RF = (Ai_target * beta * RC) / (beta - Ai_target);

    // === STEP 5: DC SUPPLY SYNTHESIS (VCC) ===
    // DC Loop: VCC - IE*RC - IB*RF - VBE = 0
    // IE = (beta+1)IB
    const Ib = ICQ / beta;
    const VCC = VBE + Ib * RF + Ie * RC;

    // === STEP 6: VERIFY & CALCULATE REMAINING PARAMETERS ===
    const Vce = VCC - Ie * RC; // Note: IE flows through RC in this specific configuration

    const Zb = beta * re;
    // Exact Input Impedance (Miller Effect Equivalent)
    const Zi = re / ((1 / beta) + (RC / (RC + RF)));
    const Zo = (RC * RF) / (RC + RF); // Assuming ro is infinite for synthesis

    // Exact Actuals
    const Av_actual = RC / re;
    const Ai_actual = (beta * RF) / (RF + beta * RC);

    const Vo_peak = Av_actual * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_{CQ} / \\alpha}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1000)}\\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'We begin by establishing the required dynamic resistance of the transistor based on the user\'s target quiescent collector current.'
        },
        {
            label: 'Required Collector Resistor ($R_C$)',
            latex: 'R_C = |A_v| \\cdot r_e',
            substituted: `R_C = ${Av_target} \\cdot ${fmt(re)}`,
            result: `R_C = ${fmt(RC / 1000)} \\text{ k}\\Omega`,
            description: 'By isolating $R_C$ in the standard voltage gain approximation equation, we synthesize the exact physical load resistor required to hit the requested Voltage Gain target.'
        },
        {
            label: 'Required Feedback Resistor ($R_F$)',
            latex: 'R_F = \\frac{|A_i| \\beta R_C}{\\beta - |A_i|}',
            substituted: `R_F = \\frac{(${fmt(Ai_target)})(${beta})(${fmt(RC / 1000)}\\text{k})}{${beta} - ${fmt(Ai_target)}}`,
            result: `R_F = ${fmt(RF / 1000)} \\text{ k}\\Omega ${is_clamped ? '\\text{ (Target Clamped)}' : ''}`,
            description: is_clamped
                ? 'The requested target Current Gain ($A_i$) exceeded the transistor\'s physical $\\beta$. This requires a negative feedback resistor, which is physically impossible. The target was clamped to 95% of $\\beta$ to synthesize a realistic value.'
                : 'By rearranging the AC current gain formula and substituting our newly synthesized $R_C$, we solve for the exact feedback resistor required to simultaneously hit our Current Gain target.'
        },
        {
            label: 'DC Bias Base Current ($I_B$)',
            latex: 'I_B = \\frac{I_{CQ}}{\\beta}',
            substituted: `I_B = \\frac{${fmt(ICQ * 1000)}\\text{ mA}}{${beta}}`,
            result: `I_B = ${fmt(Ib * 1e6)} \\text{ µA}`,
            description: 'With all physical resistors known, we determine the steady-state base current required to operate at our target $I_{CQ}$.'
        },
        {
            label: 'Synthesized Supply Voltage ($V_{CC}$)',
            latex: 'V_{CC} = V_{BE} + I_B R_F + I_E R_C',
            substituted: `V_{CC} = ${VBE} + (${fmt(Ib * 1e6)}\\text{µA})(${fmt(RF / 1000)}\\text{k}) + (${fmt(Ie * 1000)}\\text{mA})(${fmt(RC / 1000)}\\text{k})`,
            result: `V_{CC} = ${fmt(VCC)} \\text{ V}`,
            description: 'Finally, we apply Kirchhoff\'s Voltage Law (KVL) to the collector-base loop. We work backward to calculate the exact DC supply voltage ($V_{CC}$) required to push these specific currents through our newly synthesized resistors.'
        },
        {
            label: 'Saturation Check ($V_{CE}$)',
            latex: 'V_{CE} = V_{CC} - I_E R_C = V_{BE} + I_B R_F',
            substituted: `V_{CE} = ${VBE} + (${fmt(Ib * 1e6)}\\text{µA})(${fmt(RF / 1000)}\\text{k})`,
            result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
            description: 'A brilliant feature of the collector feedback configuration: because $V_{CE}$ is mathematically equal to $V_{BE} + I_B R_F$, it is impossible for the transistor to enter hard DC saturation as long as $R_F$ is a positive resistor!'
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
        const vo_t = -Av_actual * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        viPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_dual_target",
            title: `Oscilloscope: Synthesized Gains (Av = -${fmt(Av_actual)}, Ai = ${fmt(Ai_actual)})`,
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
            VCC_Required: fmt(VCC),
            Ib: fmt(Ib * 1e6),
            Ic: fmt(ICQ * 1e3),
            Ie: fmt(Ie * 1e3),
            Vce: fmt(Vce),
        },
        small_signal: {
            RC_Required: fmt(RC / 1e3),
            RF_Required: fmt(RF / 1e3),
            re: fmt(re),
            Zi: fmt(Zi),
            Zo: fmt(Zo),
            Av_Target: -Av_target,
            Ai_Target: fmt(Ai_target),
        },
        frequency_response: [],
        ic_vce_curves: [],
        transient: [],
        xy_plots,
        derivation,
        // Strictly satisfying the updated guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(ICQ * 1e3) },
    };
};