/**
 * BJT Darlington Emitter-Follower Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtDarlingtonAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_darlington_amplifier_ac',
    name: 'Darlington Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier utilizing a Darlington pair to provide massive compounded current gain and exceptionally high input impedance, typically configured as a voltage buffer.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 40, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 3300, min: 100, max: 10000, step: 10 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.2, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta1', type: 'parameter', label: 'β_1', unit: '', value: 100, min: 10, max: 400, step: 1 },
        { id: 'beta2', type: 'parameter', label: 'β_2', unit: '', value: 100, min: 10, max: 400, step: 1 },
        { id: 'VBE1', type: 'parameter', label: 'V_{BE1}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'VBE2', type: 'parameter', label: 'V_{BE2}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 10, min: 1, max: 500, step: 1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'The Darlington configuration cascades two transistors such that the emitter of the first (Q1) is tied directly to the base of the second (Q2). The AC signal is applied to the base of Q1 and the output is taken from the emitter of Q2. In the AC domain, these two devices act as a single "super transistor" with a compounded current gain equal to the product of their individual gains ($\\beta_D = \\beta_1 \\cdot \\beta_2$).'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'Applying the Superposition Theorem:\n\n1. **DC Sources Shorted:** The $V_{CC}$ supply is shorted to AC ground, grounding the collectors of both transistors.\n2. **Capacitors Shorted:** Input and output coupling capacitors are treated as short circuits.\n3. **Impedance Reflection:** The load $R_E$ is reflected through Q2, multiplied by $\\beta_2$, and then that entire impedance is reflected through Q1, multiplied again by $\\beta_1$.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** The Darlington pair provides incredible current gain ($A_i$) and unmatched input impedance ($Z_i$). It is heavily utilized when a signal source cannot provide enough power (current) to drive a low-impedance load, acting as an extreme buffer stage.\n\n**Disadvantages:** It cannot amplify voltage ($A_v \\approx 1$). Additionally, because there are two base-emitter junctions in series, the required DC bias voltage to turn the pair on is doubled ($V_{BE1} + V_{BE2} \\approx 1.4\\text{ V}$).'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
    { paramId: 'beta1', direction: 'increase', messages: ["Increasing BETA1 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta1', direction: 'decrease', messages: ["Decreasing BETA1 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta2', direction: 'increase', messages: ["Increasing BETA2 alters the circuit parameters based on its specific role."] },
    { paramId: 'beta2', direction: 'decrease', messages: ["Decreasing BETA2 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE1', direction: 'increase', messages: ["Increasing VBE1 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE1', direction: 'decrease', messages: ["Decreasing VBE1 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE2', direction: 'increase', messages: ["Increasing VBE2 alters the circuit parameters based on its specific role."] },
    { paramId: 'VBE2', direction: 'decrease', messages: ["Decreasing VBE2 alters the circuit parameters based on its specific role."] },
    { paramId: 'Vi', direction: 'increase', messages: ["Increases the amplitude of the input AC signal.","Results in a larger output voltage swing.","If increased beyond the linear region (headroom), the output waveform will experience clipping distortion."] },
    { paramId: 'Vi', direction: 'decrease', messages: ["Decreases the amplitude of the input AC signal.","Results in a smaller output voltage swing.","Maintains the transistor firmly within its linear active region."] },
    { paramId: 'freq', direction: 'increase', messages: ["Increases the operating frequency of the AC signal.","Capacitors act more like short circuits, which is ideal for mid-band operation.","If increased too much, parasitic capacitances (not modeled here) would start to reduce gain."] },
    { paramId: 'freq', direction: 'decrease', messages: ["Decreases the operating frequency of the AC signal.","Coupling and bypass capacitors present higher reactance.","If decreased below the lower cutoff frequency, the output signal will be heavily attenuated."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtDarlingtonAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RE = params.RE * 1e3;
    const beta1 = params.beta1;
    const beta2 = params.beta2;
    const VBE1 = params.VBE1;
    const VBE2 = params.VBE2;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    const betaD = beta1 * beta2;

    // Base current of Q1
    const Ib1 = (VCC - VBE1 - VBE2) / (RB + betaD * RE);
    // Emitter current of Q2
    const Ie2 = betaD * Ib1;
    // Emitter current of Q1 (≈ Base current of Q2)
    const Ie1 = beta1 * Ib1;

    const Ve2 = Ie2 * RE;
    const Vce2 = VCC - Ve2;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re1 = 0.026 / Ie1;
    const re2 = 0.026 / Ie2;

    // Total Input Impedance from Q1 base (Zb1)
    // According to textbook approx: Zb1 ≈ beta1 * beta2 * RE
    const Zb = betaD * RE;

    // Total Input Impedance: RB || Zb
    const Zi = (RB * Zb) / (RB + Zb);

    // Output Impedance: Zo ≈ re2 + (re1 / beta2)
    const Zo = re2 + (re1 / beta2);

    // Voltage Gain: Av = RE / (RE + Zo)
    const Av = RE / (RE + Zo);

    // Current Gain: Ai ≈ betaD * (RB / (RB + Zb)) (Textbook loaded current gain approximation)
    const Ai = betaD * (RB / (RB + Zb));

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Darlington Current Gain ($\\beta_D$)',
            latex: '\\beta_D = \\beta_1 \\cdot \\beta_2',
            substituted: `\\beta_D = ${beta1} \\cdot ${beta2}`,
            result: `\\beta_D = ${betaD}`,
            description: 'The fundamental characteristic of the Darlington configuration is that the total current gain of the pair is the product of the individual transistor gains.'
        },
        {
            label: 'DC Input Base Current ($I_{B1}$)',
            latex: 'I_{B1} = \\frac{V_{CC} - V_{BE1} - V_{BE2}}{R_B + \\beta_D R_E}',
            substituted: `I_{B1} = \\frac{${VCC} - ${VBE1} - ${VBE2}}{${params.RB}\\text{k} + (${betaD})${params.RE}\\text{k}}`,
            result: `I_{B1} = ${fmt(Ib1 * 1e6)} \\text{ µA}`,
            description: 'Because the emitter current of Q2 is $\\beta_D$ times larger than the input base current, the physical resistor $R_E$ is reflected to the input circuit multiplied by $\\beta_D$. Notice we must subtract two diode voltage drops ($V_{BE}$).'
        },
        {
            label: 'DC Output Emitter Current ($I_{E2}$)',
            latex: 'I_{E2} \\approx \\beta_D I_{B1}',
            substituted: `I_{E2} = ${betaD} \\cdot ${fmt(Ib1 * 1e6)}\\text{ µA}`,
            result: `I_{E2} = ${fmt(Ie2 * 1e3)} \\text{ mA}`,
            description: 'This is the large output current flowing through the load resistor $R_E$.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b \\approx \\beta_D R_E',
            substituted: `Z_b = ${betaD} \\cdot ${params.RE}\\text{k}`,
            result: `Z_b = ${fmt(Zb / 1e6)} \\text{ M}\\Omega`,
            description: 'Looking directly into the base of Q1, the AC signal sees the physical load resistor $R_E$ multiplied by the massive Darlington current gain. This results in an exceptionally high input impedance, often in the mega-ohm range.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_B || Z_b',
            substituted: `Z_i = ${params.RB}\\text{k} || ${fmt(Zb / 1000)}\\text{k}`,
            result: `Z_i = ${fmt(Zi / 1e3)} \\text{ k}\\Omega`,
            description: 'The overall input impedance includes the biasing resistor $R_B$. Because $Z_b$ is so incredibly large, $R_B$ is almost always the limiting factor that dictates the maximum possible input impedance of the amplifier.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v \\approx \\frac{R_E}{R_E + Z_o} \\approx 1',
            substituted: `A_v \\approx \\frac{${params.RE}\\text{k}}{${params.RE}\\text{k} + ${fmt(Zo)}\\,\\Omega}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'Like a standard emitter-follower, the output voltage is perfectly in-phase with the input and evaluates to just slightly less than 1. This circuit does not amplify voltage; it is purely a powerful current buffer.'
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
        // Positive Av means they are perfectly in phase
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_darlington",
            title: "Oscilloscope: In-Phase Voltage Buffer",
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
            betaD: fmt(betaD),
            Ib1: fmt(Ib1 * 1e6),
            Ie1: fmt(Ie1 * 1e3),
            Ie2: fmt(Ie2 * 1e3),
            Vce2: fmt(Vce2),
        },
        small_signal: {
            re1: fmt(re1),
            re2: fmt(re2),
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
        operating_point: { Vce: fmt(Vce2), Ic: fmt(Ie2 * 1e3) }, // Ie2 approx equals Ic2
    };
};