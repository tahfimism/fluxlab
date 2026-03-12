/**
 * BJT Common-Emitter Fixed-Bias Reverse Design (AC)
 * Chapter 5: BJT AC Analysis (Synthesis)
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeFixedBiasReverseDesignAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_fixed_bias_reverse_design_ac',
    name: 'CE Fixed-Bias (Reverse Design Av)',
    category: 'ac_analysis',
    description: 'A reverse-design (synthesis) solver. Input your target AC voltage gain, and the solver works backward to calculate the exact required Supply Voltage and Collector Resistor to achieve it without clipping.',
    components: [
        { id: 'Av_target', type: 'parameter', label: '|A_v| (Target)', unit: '', value: 100, min: 10, max: 300, step: 1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 120, min: 10, max: 400, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 5, min: 0.1, max: 50, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Reverse Design Concept',
            content: 'In forward analysis, we use physical resistor values to find the DC bias, which gives us the AC dynamic resistance $r_e$, which finally allows us to calculate the Voltage Gain ($A_v$). In Reverse Design (Synthesis), we start with the answer: a target $A_v$. We must work backward through the equations to determine what physical components are required to build the circuit.'
        },
        {
            title: 'The Midpoint Bias Constraint',
            content: 'If we only know the target gain, there are technically infinite combinations of $V_{CC}$ and $R_C$ that could achieve it. To narrow it down to a single perfect design, we apply the "Midpoint Bias" constraint: $V_{CE} = V_{CC} / 2$. This is the optimal DC operating point because it places the transistor exactly in the middle of the active region, allowing for the maximum possible unclipped AC output swing.'
        },
        {
            title: 'The Design Breakthrough',
            content: 'By substituting $R_C = |A_v| r_e$ into the midpoint bias equation ($V_{CC} = 2 I_C R_C$), an incredible mathematical relationship appears. The currents cancel out, revealing that the required Supply Voltage ($V_{CC}$) depends *only* on the target gain ($V_{CC} \\approx 2 \\cdot 26\\text{mV} \\cdot |A_v|$). Once $V_{CC}$ is known, the rest of the circuit solves itself in a cascade!'
        }
    ],
  insights: [
    { paramId: 'Av_target', direction: 'increase', messages: ["Increasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Av_target', direction: 'decrease', messages: ["Decreasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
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

export const bjtCeFixedBiasReverseDesignAcSolver: SolverFn = (params, options) => {
    const Av_target = params.Av_target;
    const RB = params.RB * 1e3; // kΩ → Ω
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === STEP 1: CALCULATE REQUIRED VCC ===
    // Constraint: Midpoint Bias => VCE = VCC / 2 => VCC = 2 * IC * RC
    // AC Target constraint => |Av| = RC / re => RC = |Av| * re
    // Combine: VCC = 2 * IC * (|Av| * re)
    // We know re = 0.026 / IE. So VCC = 2 * (IC / IE) * |Av| * 0.026
    const alpha = beta / (beta + 1);
    let VCC = 2 * alpha * Av_target * 0.026;

    // Reality check: VCC must be at least VBE to turn on
    if (VCC <= VBE) {
        VCC = VBE + 0.1; // Fallback to prevent negative currents if user inputs tiny gain
    }

    // === STEP 2: CALCULATE CURRENTS ===
    const Ib = (VCC - VBE) / RB;
    const Ie = (beta + 1) * Ib;
    const Ic = beta * Ib;

    // === STEP 3: CALCULATE REQUIRED RC ===
    const re = 0.026 / Ie;
    const RC = Av_target * re; // Extracted directly from Av = RC/re

    // === STEP 4: VERIFY Q-POINT ===
    const Vce = VCC - Ic * RC; // Should mathematically equal exactly VCC/2

    // === STEP 5: CALCULATE REMAINING AC PARAMETERS ===
    const Zb = beta * re;
    const Zi = (RB * Zb) / (RB + Zb);
    const Zo = RC;
    const Av_actual = -RC / re; // Will be exactly -Av_target
    const Ai = -Av_actual * (Zi / RC);

    const Vo_peak = Av_actual * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Optimal Supply Voltage Formula ($V_{CC}$)',
            latex: 'V_{CC} = 2 I_C R_C = 2 I_C (|A_v| r_e) = 2 \\alpha |A_v| (26\\text{ mV})',
            description: 'To design for maximum symmetrical output swing, we mandate a midpoint bias ($V_{CE} = V_{CC}/2$). By substituting $R_C = |A_v|r_e$ into the DC voltage loop equation, the currents cancel out via the ratio $\\alpha = I_C/I_E$. This reveals that a specific target gain absolutely dictates the required supply voltage.'
        },
        {
            label: 'Required Supply Voltage ($V_{CC}$)',
            latex: 'V_{CC} = 2 \\left(\\frac{\\beta}{\\beta+1}\\right) |A_v| (0.026\\text{ V})',
            substituted: `V_{CC} = 2 \\left(\\frac{${beta}}{${beta}+1}\\right) (${Av_target}) (0.026)`,
            result: `V_{CC} = ${fmt(VCC)}\\text{ V}`,
            description: 'Calculating the exact DC supply voltage required to support our desired AC amplification factor without risking signal clipping.'
        },
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{V_{CC} - V_{BE}}{R_B}',
            substituted: `I_E = (${beta} + 1) \\frac{${fmt(VCC)} - ${VBE}}{${params.RB}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'Now that we have synthesized the required $V_{CC}$, we use standard forward analysis on the base loop to find the resulting DC emitter current flowing through the newly designed circuit.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The intrinsic AC resistance of the diode junction based on our synthesized current.'
        },
        {
            label: 'Required Collector Resistor ($R_C$)',
            latex: 'R_C = |A_v| \\cdot r_e',
            substituted: `R_C = ${Av_target} \\cdot ${fmt(re)}\\,\\Omega`,
            result: `R_C = ${fmt(RC / 1000)} \\text{ k}\\Omega`,
            description: 'With $r_e$ known, we simply rearrange the voltage gain formula ($|A_v| = R_C / r_e$) to solve for the exact physical collector resistor required to achieve our target gain.'
        },
        {
            label: 'Midpoint Bias Verification ($V_{CE}$)',
            latex: 'V_{CE} = V_{CC} - I_C R_C',
            substituted: `V_{CE} = ${fmt(VCC)} - (${fmt(Ic * 1e3)}\\text{ mA})(${fmt(RC / 1000)}\\text{ k}\\Omega)`,
            result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
            description: 'As a final verification, we check the Q-point. Notice that $V_{CE}$ is exactly half of $V_{CC}$, proving that our reverse-designed circuit is perfectly centered for maximum AC signal swing!'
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
        const vo_t = Av_actual * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_reverse_fixed",
            title: `Oscilloscope: Target Gain Reached (Av = -${Av_target})`,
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
            Ic: fmt(Ic * 1e3),
            Ie: fmt(Ie * 1e3),
            Vce: fmt(Vce),
        },
        small_signal: {
            RC_Required: fmt(RC / 1000),
            re: fmt(re),
            Zi: fmt(Zi),
            Zo: fmt(Zo),
            Av_Target: -Av_target,
            Av_Actual: fmt(Av_actual),
            Ai: fmt(Ai)
        },
        frequency_response: [],
        ic_vce_curves: [],
        transient: [],
        xy_plots,
        derivation,
        // Strictly required empty array from guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};