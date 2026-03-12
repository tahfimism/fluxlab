/**
 * BJT Common-Emitter Unbypassed Emitter-Bias Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeUnbypassedEmitterBiasAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_unbypassed_emitter_bias_amplifier_ac',
    name: 'CE Unbypassed Emitter-Bias Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier where the emitter resistor is not bypassed, providing AC negative feedback to stabilize the voltage gain and vastly increase input impedance.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 20, min: 1, max: 50, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 0.56, min: 0.01, max: 10, step: 0.01 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 120, min: 10, max: 400, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 10, min: 1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'This Common-Emitter configuration includes an emitter resistor ($R_E$) that is NOT bypassed by a capacitor. Therefore, $R_E$ remains present in both the DC and AC equivalent circuits. The presence of $R_E$ in the AC model creates a local negative feedback mechanism known as "emitter degeneration" or "swamping."'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: '1. **DC Sources Shorted:** $V_{CC}$ is tied to AC ground, placing $R_B$ and $R_C$ in parallel with the transistor input and output loops, respectively.\n2. **Capacitors Shorted:** Input and output coupling capacitors act as shorts at the operating frequency.\n3. **Emitter Intact:** Because there is no bypass capacitor, the small-signal AC current must flow through the physical resistor $R_E$. The emitter terminal is no longer at AC ground. (Note: Output internal resistance $r_o$ is typically ignored in this specific derivation as it vastly over-complicates the math with minimal accuracy improvement for unbypassed circuits).'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** The primary benefit is vastly increased Input Impedance ($Z_i$) and incredible Voltage Gain stability. The gain ($A_v$) becomes largely dependent on the ratio of external resistors ($R_C/R_E$) rather than the unpredictable internal parameters of the transistor (like $r_e$ or $\\beta$).\n\n**Disadvantages:** The trade-off for this stability is a severe reduction in Voltage Gain. The unbypassed $R_E$ drastically limits the amplification factor compared to a standard bypassed configuration.'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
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

export const bjtCeUnbypassedEmitterBiasAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    const Vce = VCC - Ic * RC - Ie * RE;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie

    // Base impedance: Zb = beta*re + (beta+1)*RE
    // Textbook often uses the approximation Zb ≈ beta*(re + RE)
    const Zb = beta * re + (beta + 1) * RE;

    // Total Input Impedance: RB || Zb
    const Zi = (RB * Zb) / (RB + Zb);

    // Output Impedance: RC (ignoring ro as per standard text analysis for unbypassed CE)
    const Zo = RC;

    // Voltage Gain: Av = - (beta * RC) / Zb ≈ -RC / RE
    const Av = -(beta * RC) / Zb;

    // Current Gain: Ai = - Av * (Zi / RC)
    const Ai = -Av * (Zi / RC);

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{V_{CC} - V_{BE}}{R_B + (\\beta + 1)R_E}',
            substituted: `I_E = (${beta} + 1) \\frac{${VCC} - ${VBE}}{${params.RB}\\text{k} + (${beta} + 1)${params.RE}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'We first find the DC emitter current to establish the quiescent operating point. Even though the AC gain will rely heavily on external resistors, $I_E$ is still required to find the intrinsic $r_e$ parameter of the base-emitter diode.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The intrinsic AC resistance of the forward-biased junction. In this unbypassed configuration, you will notice that $r_e$ becomes "swamped" out by the much larger physical resistor $R_E$, making the overall circuit far less sensitive to temperature changes.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b = \\beta r_e + (\\beta + 1)R_E \\approx \\beta(r_e + R_E)',
            substituted: `Z_b = ${beta}(${fmt(re)}) + (${beta} + 1)(${params.RE}\\text{k})`,
            result: `Z_b = ${fmt(Zb / 1e3)} \\text{ k}\\Omega`,
            description: 'Because $R_E$ is not bypassed to ground, the input signal sees the impedance of both $r_e$ and $R_E$. However, because the actual emitter current is $(\\beta + 1)$ times larger than the base current, both resistances are "reflected" to the base side multiplied by a factor of roughly $\\beta$. This results in a massive increase in input impedance compared to bypassed circuits.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_B || Z_b',
            substituted: `Z_i = ${params.RB}\\text{k} || ${fmt(Zb / 1e3)}\\text{k}`,
            result: `Z_i = ${fmt(Zi / 1e3)} \\text{ k}\\Omega`,
            description: 'The overall input impedance includes the biasing resistor $R_B$ in parallel with the transistor base impedance. Because $Z_b$ is so incredibly large in this circuit, $R_B$ often plays a major limiting role in dictating the final $Z_i$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = -\\frac{\\beta R_C}{Z_b} \\approx -\\frac{R_C}{R_E}',
            substituted: `A_v = -\\frac{${beta} \\cdot ${params.RC}\\text{k}}{${fmt(Zb / 1e3)}\\text{k}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'The voltage gain is heavily reduced compared to standard configurations. Looking at the approximation ($-R_C/R_E$), we can clearly see that if $R_E \\gg r_e$, the gain is entirely dictated by the ratio of the external resistors. This means swapping the transistor to one with a totally different $\\beta$ will hardly affect the final AC voltage gain.'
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

        viPoints.push(vi_t * 1000); // Scale to mV for viewing
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_unbypassed",
            title: "Oscilloscope: Stabilized Inverted Waveforms",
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
        // Strictly satisfying the updated required array from the guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};