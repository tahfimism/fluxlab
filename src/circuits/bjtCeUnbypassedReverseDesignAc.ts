/**
 * BJT Common-Emitter Unbypassed Reverse Design (AC)
 * Chapter 5: BJT AC Analysis (Synthesis)
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeUnbypassedReverseDesignAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_unbypassed_reverse_design_ac',
    name: 'CE Unbypassed (Reverse Design Av)',
    category: 'ac_analysis',
    description: 'Input a target AC voltage gain, and the solver algebraically works backward through simultaneous DC and AC equations to calculate the exact unbypassed Emitter Resistor (RE) required to swamp the circuit to that precise gain.',
    components: [
        { id: 'Av_target', type: 'parameter', label: '|A_v| (Target)', unit: '', value: 4, min: 1, max: 100, step: 0.1 },
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 20, min: 1, max: 50, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 120, min: 10, max: 400, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 10, min: 0.1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'The Reverse Design Problem',
            content: 'In standard analysis, adding an unbypassed $R_E$ stabilizes the gain but reduces it. If an engineer needs a very specific target gain ($A_v$), they must find the exact $R_E$ to cause the correct amount of "swamping." However, $R_E$ dictates the DC emitter current, which dictates the dynamic AC resistance $r_e$, which dictates the gain. Because $R_E$ exists in both domains, finding it requires solving a simultaneous system.'
        },
        {
            title: 'Simultaneous AC/DC Substitution',
            content: 'The exact AC gain is given by $|A_v| = \\frac{\\beta R_C}{\\beta r_e + (\\beta + 1) R_E}$. \nMeanwhile, the DC current is $I_E = \\frac{V_{CC} - V_{BE}}{R_B/(\\beta+1) + R_E}$, meaning $r_e = \\frac{26\\text{ mV}}{I_E}$. \nBy algebraically substituting the $I_E$ equation entirely into the $r_e$ slot of the $A_v$ equation, we can isolate $R_E$ completely to one side of the equal sign, allowing us to synthesize the exact component value directly without guessing.'
        },
        {
            title: 'Gain Limitations',
            content: 'Because a physical resistor cannot have a negative value, there is a maximum possible gain for any given $V_{CC}$, $R_B$, and $R_C$ combination. If the requested target gain is too high, the required $R_E$ would mathematically become negative, meaning the internal $r_e$ alone drops the gain below the target. In this solver, if a target is unreachable, $R_E$ is clamped near zero.'
        }
    ],
  insights: [
    { paramId: 'Av_target', direction: 'increase', messages: ["Increasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'Av_target', direction: 'decrease', messages: ["Decreasing AV_TARGET alters the circuit parameters based on its specific role."] },
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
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

export const bjtCeUnbypassedReverseDesignAcSolver: SolverFn = (params, options) => {
    const Av_target = params.Av_target;
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === STEP 1: SOLVE SIMULTANEOUS EQUATION FOR RE ===
    // Equation derived in logic breakdown:
    // RE = [ α(RC/|Av|) - K3*RB ] / [ 1 + K3*(β+1) ]
    // Where K3 = (β * 0.026) / ( (β+1)^2 * (VCC - VBE) )

    const alpha = beta / (beta + 1);
    const K3 = (beta * 0.026) / (Math.pow(beta + 1, 2) * (VCC - VBE));

    let RE = (alpha * (RC / Av_target) - K3 * RB) / (1 + K3 * (beta + 1));

    // Physical constraint: Resistors cannot be negative.
    let is_clamped = false;
    if (RE <= 0) {
        RE = 1; // Clamp to 1 ohm to prevent divide-by-zero
        is_clamped = true;
    }

    // === STEP 2: FORWARD ANALYSIS WITH FOUND RE ===
    const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
    const Ie = (beta + 1) * Ib;
    const Ic = beta * Ib;
    const Vce = VCC - Ic * RC - Ie * RE;

    const re = 0.026 / Ie;

    const Zb = beta * re + (beta + 1) * RE;
    const Zi = (RB * Zb) / (RB + Zb);
    const Zo = RC;

    // Exact Voltage Gain
    const Av_actual = -(beta * RC) / Zb;
    const Ai = -Av_actual * (Zi / RC);

    const Vo_peak = Av_actual * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Exact Synthesis Formula for $R_E$',
            latex: 'R_E = \\frac{\\alpha \\frac{R_C}{|A_v|} - K_3 R_B}{1 + K_3(\\beta + 1)}, \\quad K_3 = \\frac{\\beta (0.026)}{(\\beta+1)^2 (V_{CC} - V_{BE})}',
            description: 'By substituting the DC loop equation ($I_E$) into the dynamic resistance ($r_e$), and then substituting that result into the exact AC voltage gain equation ($|A_v| = \\beta R_C / Z_b$), we can algebraically isolate $R_E$. This master equation guarantees the correct component value.'
        },
        {
            label: 'Constant $K_3$',
            latex: 'K_3 = \\frac{120 (0.026)}{(121)^2 (19.3)}',
            substituted: `K_3 = ${fmtE(K3)}`,
            description: 'Calculating the $K_3$ constant, which maps the DC voltage overhead to the transistor current gain parameters.'
        },
        {
            label: 'Required Emitter Resistor ($R_E$)',
            latex: `R_E = \\frac{${fmt(alpha)} \\cdot \\frac{${RC}}{${Av_target}} - (${fmtE(K3)})(${RB})}{1 + (${fmtE(K3)})(${beta + 1})}`,
            result: `R_E = ${fmt(RE)} \\,\\Omega ${is_clamped ? '\\text{ (Clamped)}' : ''}`,
            description: is_clamped
                ? 'The target gain requested is too high for this specific RC/RB combination (it requires a negative resistor). Clamped to 1 ohm.'
                : 'The exact physical resistor required to swamp the AC signal enough to hit our precise target gain while simultaneously fulfilling the DC bias requirements.'
        },
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{V_{CC} - V_{BE}}{R_B + (\\beta + 1)R_E}',
            substituted: `I_E = (${beta} + 1) \\frac{${VCC} - ${VBE}}{${params.RB}\\text{k} + (${beta} + 1)(${fmt(RE / 1000)}\\text{k})}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'Using the $R_E$ we just synthesized, we work forward to find the resulting DC bias current.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The internal AC resistance dictated by our newly established bias current.'
        },
        {
            label: 'Actual Voltage Gain Verification ($A_v$)',
            latex: 'A_v = -\\frac{\\beta R_C}{\\beta r_e + (\\beta + 1)R_E}',
            substituted: `A_v = -\\frac{${beta}(${params.RC}\\text{k})}{${beta}(${fmt(re)}) + ${beta + 1}(${fmt(RE)})}`,
            result: `A_v = ${fmt(Av_actual)}`,
            description: 'Finally, we plug our synthesized $R_E$ and derived $r_e$ back into the exact AC gain formula to verify we hit our target (accounting for the standard $180^\\circ$ phase inversion).'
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
            id: "ac_waveforms_reverse_unbypassed",
            title: `Oscilloscope: Swamped Gain Verified (Av = ${fmt(Av_actual)})`,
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
            RE_Required: fmt(RE),
            re: fmt(re),
            Zb: fmt(Zb),
            Zi: fmt(Zi),
            Av_Target: -Av_target,
            Av_Actual: fmt(Av_actual),
            Ai: fmt(Ai)
        },
        frequency_response: [],
        ic_vce_curves: [],
        transient: [],
        xy_plots,
        derivation,
        // Strictly satisfying the updated required array from the guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};
