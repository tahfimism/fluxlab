/**
 * BJT Cascaded System Reverse Design (Multi-Stage Synthesis)
 * Chapter 5: BJT AC Analysis (Synthesis)
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCascadedReverseDesignAvTemplate: CircuitTemplate = {
    circuit_id: 'bjt_cascaded_reverse_design_av',
    name: 'Cascaded System (Reverse Design AvT)',
    category: 'ac_analysis',
    description: 'Input a massive Target Total System Gain, and the solver builds a quadratic equation to synthesize the exact uniform collector resistors required, fully accounting for inter-stage loading.',
    components: [
        { id: 'AvT_target', type: 'parameter', label: 'A_{vT} (Target)', unit: '', value: 5000, min: 100, max: 50000, step: 100 },
        { id: 'ICQ', type: 'parameter', label: 'I_{CQ} (Per Stage)', unit: 'mA', value: 1.2, min: 0.1, max: 20, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B (Bias)', unit: 'kΩ', value: 10, min: 1, max: 100, step: 0.1 },
        { id: 'RL', type: 'resistor', label: 'R_L (Final Load)', unit: 'kΩ', value: 10, min: 0.1, max: 100, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 150, min: 10, max: 400, step: 1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 0.5, min: 0.01, max: 10, step: 0.01 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'The Inter-Stage Loading Challenge',
            content: 'When cascading two identical Common-Emitter stages to multiply their gains ($A_{vT} = A_{v1} \\cdot A_{v2}$), designing them is not as simple as picking two random gains. The input impedance of the second stage ($Z_{i2}$) sits directly in parallel with the collector resistor of the first stage ($R_{C1}$). This "loads down" Stage 1, making its gain dependent on the design of Stage 2.'
        },
        {
            title: 'Quadratic Synthesis',
            content: 'To synthesize the required identical collector resistors ($R_C$) for a specific total gain, we substitute the parallel resistance formulas directly into the total gain equation: $A_{vT} = [\\frac{R_C || Z_{i2}}{r_e}] \\cdot [\\frac{R_C || R_L}{r_e}]$. By expanding this, it forms a standard quadratic equation: $a R_C^2 + b R_C + c = 0$. Solving this quadratic gives us the exact physical resistor value needed without iterative guessing!'
        },
        {
            title: 'The Maximum Gain Limit',
            content: 'There is a mathematical limit to how much gain two stages can provide. If $R_C$ were infinitely large, the maximum possible gain is limited purely by the parasitic loads: $A_{v(max)} = (Z_{i2}/r_e) \\cdot (R_L/r_e)$. If a user requests a target greater than this absolute limit, the quadratic solver yields imaginary roots. The solver will detect this and automatically clamp the target to a solvable limit.'
        }
    ],
  insights: [
    { paramId: 'AvT_target', direction: 'increase', messages: ["Increasing AVT_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'AvT_target', direction: 'decrease', messages: ["Decreasing AVT_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'ICQ', direction: 'increase', messages: ["Increasing ICQ alters the circuit parameters based on its specific role."] },
    { paramId: 'ICQ', direction: 'decrease', messages: ["Decreasing ICQ alters the circuit parameters based on its specific role."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RL', direction: 'increase', messages: ["Reduces the loading effect on the amplifier output.","Increases the effective AC voltage gain closer to the unloaded or open-circuit gain.","Allows for a larger output voltage swing without clipping."] },
    { paramId: 'RL', direction: 'decrease', messages: ["Increases the loading effect on the amplifier output.","Decreases the effective AC voltage gain as more signal is dropped across the internal output impedance.","May cause premature signal clipping or distortion if the load draws too much current."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'Vi', direction: 'increase', messages: ["Increases the amplitude of the input AC signal.","Results in a larger output voltage swing.","If increased beyond the linear region (headroom), the output waveform will experience clipping distortion."] },
    { paramId: 'Vi', direction: 'decrease', messages: ["Decreases the amplitude of the input AC signal.","Results in a smaller output voltage swing.","Maintains the transistor firmly within its linear active region."] },
    { paramId: 'freq', direction: 'increase', messages: ["Increases the operating frequency of the AC signal.","Capacitors act more like short circuits, which is ideal for mid-band operation.","If increased too much, parasitic capacitances (not modeled here) would start to reduce gain."] },
    { paramId: 'freq', direction: 'decrease', messages: ["Decreases the operating frequency of the AC signal.","Coupling and bypass capacitors present higher reactance.","If decreased below the lower cutoff frequency, the output signal will be heavily attenuated."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCascadedReverseDesignAvSolver: SolverFn = (params, options) => {
    let AvT_target = params.AvT_target;
    const ICQ = params.ICQ / 1000; // mA → A
    const RB = params.RB * 1e3; // kΩ → Ω
    const RL = params.RL * 1e3;
    const beta = params.beta;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === STEP 1: DYNAMIC PARAMETERS ===
    const Ie = ICQ; // Ie ≈ Icq
    const re = 0.026 / Ie;

    // Stage Input Impedance (assuming identical stages)
    const Zb = beta * re;
    const Zi = (RB * Zb) / (RB + Zb);

    // === STEP 2: MAXIMUM THEORETICAL GAIN CHECK ===
    // Absolute max gain occurs if RC approaches infinity
    const Av_max = (Zi / re) * (RL / re);

    let is_clamped = false;
    if (AvT_target >= Av_max) {
        // Limit target to 95% of theoretical max to ensure a real, solvable root for RC
        AvT_target = Av_max * 0.95;
        is_clamped = true;
    }

    // === STEP 3: QUADRATIC SYNTHESIS OF RC ===
    // Formula: AvT = ( (RC || Zi) / re ) * ( (RC || RL) / re )
    // Let K = (AvT * re^2) / (Zi * RL). 
    // (1 - K)RC^2 - K(Zi + RL)RC - K(Zi * RL) = 0

    const K = (AvT_target * re * re) / (Zi * RL);
    const a = 1 - K;
    const b = -K * (Zi + RL);
    const c = -K * (Zi * RL);

    // Solve quadratic: RC = (-b + sqrt(b^2 - 4ac)) / 2a
    const discriminant = (b * b) - (4 * a * c);
    const RC = (-b + Math.sqrt(discriminant)) / (2 * a);

    // === STEP 4: VERIFY INDIVIDUAL STAGE GAINS ===
    const R_out_stage1 = (RC * Zi) / (RC + Zi);
    const Av1 = -R_out_stage1 / re;

    const R_out_stage2 = (RC * RL) / (RC + RL);
    const Av2 = -R_out_stage2 / re;

    const AvT_actual = Av1 * Av2;

    const Vo_peak = AvT_actual * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Dynamic Resistance & Inter-Stage Load',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_{CQ}}, \\quad Z_{i2} = R_B || \\beta r_e',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(ICQ * 1000)}\\text{ mA}} = ${fmt(re)}\\,\\Omega, \\quad Z_{i2} = ${params.RB}\\text{k} || (${beta} \\cdot ${fmt(re)})`,
            result: `Z_{i2} = ${fmt(Zi / 1000)} \\text{ k}\\Omega`,
            description: 'First, we establish the internal transistor resistance from the target DC bias. Then, we calculate the input impedance of the second stage ($Z_{i2}$). This is the critical "parasitic load" that drags down the gain of the first stage.'
        },
        {
            label: 'Absolute Maximum Theoretical Gain',
            latex: 'A_{vT(max)} = \\left(\\frac{Z_{i2}}{r_e}\\right)\\left(\\frac{R_L}{r_e}\\right)',
            substituted: `A_{vT(max)} = \\left(\\frac{${fmt(Zi)}\\,\\Omega}{${fmt(re)}\\,\\Omega}\\right)\\left(\\frac{${params.RL}\\text{k}\\Omega}{${fmt(re)}\\,\\Omega}\\right)`,
            result: `A_{vT(max)} = ${fmt(Av_max)}`,
            description: 'If the collector resistors ($R_C$) were infinitely large, the gains would be dictated purely by $Z_{i2}$ and $R_L$. This defines the absolute ceiling of amplification. ' + (is_clamped ? 'Because the requested target exceeded this limit, it was automatically clamped to 95% of the maximum to remain physically solvable.' : 'Our target gain is safely below this limit.')
        },
        {
            label: 'Quadratic Equation Constants',
            latex: 'K = \\frac{A_{vT} r_e^2}{Z_{i2} R_L}, \\quad a = 1-K, \\quad b = -K(Z_{i2} + R_L), \\quad c = -KZ_{i2}R_L',
            substituted: `K = \\frac{(${fmt(AvT_target)})(${fmt(re)})^2}{(${fmt(Zi)})(${params.RL}\\text{k})} = ${fmt(K)}`,
            result: `a = ${fmt(a)}, \\quad b = ${fmt(b)}, \\quad c = ${fmtE(c)}`,
            description: 'To find the required $R_C$, we substitute the parallel impedance formulas into the total gain equation and expand it, resulting in a standard quadratic polynomial form ($a R_C^2 + b R_C + c = 0$).'
        },
        {
            label: 'Synthesized Collector Resistor ($R_C$)',
            latex: 'R_C = \\frac{-b + \\sqrt{b^2 - 4ac}}{2a}',
            substituted: `R_C = \\frac{-(${fmt(b)}) + \\sqrt{(${fmt(b)})^2 - 4(${fmt(a)})(${fmtE(c)})}}{2(${fmt(a)})}`,
            result: `R_C = ${fmt(RC / 1000)} \\text{ k}\\Omega`,
            description: 'Solving the quadratic formula yields the exact, mathematically perfect physical resistor required for the collector of both stages to achieve the target gain.'
        },
        {
            label: 'Loaded Gain Verification',
            latex: 'A_{v1} = -\\frac{R_C || Z_{i2}}{r_e}, \\quad A_{v2} = -\\frac{R_C || R_L}{r_e}, \\quad A_{vT} = A_{v1} \\cdot A_{v2}',
            substituted: `A_{v1} = ${fmt(Av1)}, \\quad A_{v2} = ${fmt(Av2)}`,
            result: `A_{vT} = ${fmt(AvT_actual)}`,
            description: 'Using standard forward analysis with our newly synthesized $R_C$, we verify the individual stage gains. Because two CE stages invert the signal twice, the final system gain is positive (in-phase).'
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
        // Positive AvT means in-phase final output
        const vo_t = AvT_actual * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_cascaded_reverse",
            title: `Oscilloscope: System Synthesized (AvT = ${fmt(AvT_actual)})`,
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
            ICQ_Target: fmt(ICQ * 1e3),
            re: fmt(re),
        },
        small_signal: {
            RC_Required: fmt(RC / 1e3),
            Zi_Stage2: fmt(Zi / 1e3),
            Av_Max_Limit: fmt(Av_max),
            Av1_Actual: fmt(Av1),
            Av2_Actual: fmt(Av2),
            AvT_Actual: fmt(AvT_actual),
        },
        frequency_response: [],
        ic_vce_curves: [],
        transient: [],
        xy_plots,
        derivation,
        // operating_point is loosely defined here since user supplied ICQ directly
        operating_point: { Vce: 0, Ic: fmt(ICQ * 1e3) },
    };
};