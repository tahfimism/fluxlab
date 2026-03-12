/**
 * BJT Emitter-Follower (Common-Collector) Amplifier (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtEmitterFollowerAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_emitter_follower_amplifier_ac',
    name: 'Emitter-Follower Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC buffer amplifier where the output is taken from the emitter, providing exceptionally high input impedance, low output impedance, and a voltage gain of approximately 1 with no phase shift.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 220, min: 10, max: 2000, step: 1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 3.3, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 10, max: 300, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 10, min: 1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'The Emitter-Follower (also known as the Common-Collector) configuration injects the AC input signal into the base and extracts the output directly from the emitter terminal. The collector is tied straight to the DC supply, which becomes an AC ground. The defining characteristic of this circuit is that the output voltage "follows" the input voltage exactly in both magnitude and phase, resulting in a voltage gain ($A_v$) of just slightly less than 1.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: '1. **DC Sources Shorted:** The $V_{CC}$ supply is shorted to AC ground, meaning the collector terminal is grounded for the small-signal model.\n2. **Capacitors Shorted:** Input and output coupling capacitors are treated as short circuits at the operating frequency.\n3. **Output Location:** The output is measured across the emitter resistor $R_E$. Because the collector is grounded, the standard $r_o$ parameter of the transistor sits in parallel with $R_E$, though it is often large enough ($\ge 10R_E$) to be completely ignored in standard analysis.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** This configuration is the ultimate impedance matching device. It features a very high input impedance ($Z_i$) and a very low output impedance ($Z_o$). It is universally used as a "buffer" stage between a high-impedance source and a low-impedance load to prevent the signal from dropping out due to loading effects.\n\n**Disadvantages:** It cannot amplify voltage. If a system requires voltage amplification, a Common-Emitter stage must be placed before the Emitter-Follower.'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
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

export const bjtEmitterFollowerAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
    const Ie = (beta + 1) * Ib;
    const Ic = beta * Ib;

    const Ve = Ie * RE;
    const Vc = VCC; // Collector is tied to VCC
    const Vce = Vc - Ve;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie

    // Transistor Input Impedance from base: Zb = beta*re + (beta+1)*RE ≈ beta(re + RE)
    const Zb = beta * re + (beta + 1) * RE;

    // Total Input Impedance: RB || Zb
    const Zi = (RB * Zb) / (RB + Zb);

    // Output Impedance: re || RE (assuming ro is infinitely large)
    const Zo = (re * RE) / (re + RE);

    // Voltage Gain: Av = RE / (re + RE)
    const Av = RE / (re + RE);

    // Current Gain: Ai = Av * (Zi / RE) (Magnitude definition)
    const Ai = Av * (Zi / RE);

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{V_{CC} - V_{BE}}{R_B + (\\beta + 1)R_E}',
            substituted: `I_E = (${beta} + 1) \\frac{${VCC} - ${VBE}}{${params.RB}\\text{k} + (${beta} + 1)${params.RE}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'First, we establish the DC operating point. The emitter resistor reflects back into the base circuit scaled by $(\\beta + 1)$, which heavily dictates the DC base current. Solving for $I_E$ is required to map the device to the AC domain.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'We calculate the internal dynamic AC resistance of the forward-biased base-emitter junction. Because this circuit uses massive negative feedback through $R_E$, $r_e$ will end up being very small compared to the external circuitry, meaning variations in $r_e$ won\'t severely impact performance.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b = \\beta r_e + (\\beta + 1)R_E \\approx \\beta(r_e + R_E)',
            substituted: `Z_b = ${beta}(${fmt(re)}) + (${beta} + 1)(${params.RE}\\text{k})`,
            result: `Z_b = ${fmt(Zb / 1e3)} \\text{ k}\\Omega`,
            description: 'Looking directly into the base, the input signal sees the tiny $r_e$ resistance in series with the much larger $R_E$ resistance. Both are multiplied by the transistor\'s current gain, resulting in an exceptionally high input impedance that prevents the circuit from loading down previous stages.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_B || Z_b',
            substituted: `Z_i = ${params.RB}\\text{k} || ${fmt(Zb / 1e3)}\\text{k}`,
            result: `Z_i = ${fmt(Zi / 1e3)} \\text{ k}\\Omega`,
            description: 'The overall input impedance $Z_i$ must account for the biasing resistor $R_B$. Because $Z_b$ is so large, the physical resistor $R_B$ often becomes the limiting factor that dictates the maximum possible input impedance of the final amplifier.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o = r_e || R_E \\approx r_e',
            substituted: `Z_o = ${fmt(re)}\\,\\Omega || ${params.RE}\\text{k}\\Omega`,
            result: `Z_o = ${fmt(Zo)} \\,\\Omega`,
            description: 'Looking back into the emitter terminal from the load (with the source set to zero), the output impedance is essentially the small internal $r_e$ in parallel with $R_E$. This extremely low output impedance is what makes the circuit a perfect current buffer.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = \\frac{R_E}{R_E + r_e}',
            substituted: `A_v = \\frac{${params.RE}\\text{k}}{${params.RE}\\text{k} + ${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'Notice that there is no negative sign! The output voltage is perfectly in phase with the input voltage. Because $R_E \\gg r_e$, the fraction evaluates to just slightly less than 1, proving why it is called a "unity follower."'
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
        // Note: No negative sign, Av is positive. They are in phase.
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000); // Scale to mV for viewing
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_ef",
            title: "Oscilloscope: In-Phase Buffer Waveforms",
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
        // Required by updated guide
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};