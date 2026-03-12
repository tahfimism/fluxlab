/**
 * BJT Common-Emitter Fixed-Bias Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeFixedBiasAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_fixed_bias_amplifier_ac',
    name: 'Common-Emitter Fixed-Bias Amplifier (AC)',
    category: 'ac_analysis',
    description: 'The fundamental common-emitter AC amplifier, demonstrating high voltage gain and a 180-degree phase shift.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 12, min: 1, max: 30, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 3, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 10, max: 300, step: 1 },
        { id: 'ro', type: 'parameter', label: 'r_o', unit: 'kΩ', value: 50, min: 1, max: 200, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 2, min: 0.1, max: 50, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'The Common-Emitter (CE) Fixed-Bias configuration is the most basic BJT small-signal amplifier. The input AC signal is injected at the base, and the amplified output is extracted from the collector. It is characterized by moderate input impedance, moderately high output impedance (largely dictated by $R_C$), and a substantial voltage gain. Crucially, it introduces a $180^\\circ$ phase inversion between the input and output waveforms.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'To analyze this circuit in the AC domain (using the Superposition Theorem), we apply the following transformations: \n\n1. **DC Sources to Ground:** The DC supply $V_{CC}$ is set to zero volts, effectively connecting the top of $R_B$ and $R_C$ to AC ground.\n2. **Capacitors as Shorts:** The input and output coupling capacitors are assumed to have negligible reactance at the operating frequency and are replaced by short circuits. \nThe transistor is replaced by its $r_e$ equivalent model, featuring an input base resistance $\\beta r_e$, a controlled current source $\\beta I_b$, and an internal output resistance $r_o$.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** It requires very few components and provides excellent voltage amplification, making it a standard theoretical starting point for learning AC analysis.\n\n**Disadvantages:** The DC operating point ($Q$-point) is highly unstable and extremely sensitive to changes in $\\beta$. Because the AC parameter $r_e$ is strictly dependent on the DC emitter current ($r_e = 26\\text{ mV} / I_E$), this DC instability directly causes unpredictable variations in the AC voltage gain ($A_v$) if the temperature fluctuates or if the transistor is replaced.'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'RB', direction: 'increase', messages: ["Increases the resistance in the base biasing network (RB).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'RB', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (RB).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'ro', direction: 'increase', messages: ["Increasing RO alters the circuit parameters based on its specific role."] },
    { paramId: 'ro', direction: 'decrease', messages: ["Decreasing RO alters the circuit parameters based on its specific role."] },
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

export const bjtCeFixedBiasAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const beta = params.beta;
    const ro = params.ro * 1e3;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS (Prerequisite for AC) ===
    const Ib = (VCC - VBE) / RB;
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    const Vce = VCC - Ic * RC;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie
    const Zb = beta * re;
    const Zi = (RB * Zb) / (RB + Zb); // RB || beta*re
    const Zo = (RC * ro) / (RC + ro); // RC || ro
    const Av = -Zo / re;              // Voltage gain
    const Ai = -Av * (Zi / RC);       // Current gain (unloaded)

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{V_{CC} - V_{BE}}{R_B}',
            substituted: `I_E = (${beta} + 1) \\frac{${VCC} - ${VBE}}{${params.RB}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'Before any AC parameters can be found, we must determine the DC operating point. The AC dynamic response of a diode junction depends heavily on the steady-state DC current flowing through it. We calculate $I_E$ to find this dynamic junction resistance.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The $r_e$ parameter defines the AC resistance of the forward-biased base-emitter junction. Keep in mind that 26 mV is a room-temperature constant derived from the thermal voltage equation ($V_T = kT/q$). This establishes the vital link between the DC bias state and the AC small-signal model.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b = \\beta r_e',
            substituted: `Z_b = ${beta} \\cdot ${fmt(re)}`,
            result: `Z_b = ${fmt(Zb)} \\,\\Omega`,
            description: 'Looking directly into the base of the transistor, the small emitter resistance $r_e$ is reflected back to the base side scaled by a factor of $\\beta$. This occurs because the base only "sees" a fraction ($1/\\beta$) of the total emitter current.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_B || Z_b',
            substituted: `Z_i = ${params.RB}\\text{k} || ${fmt(Zb / 1000)}\\text{k}`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'In the AC equivalent circuit, the DC source $V_{CC}$ is shorted to ground. This places the biasing resistor $R_B$ in parallel with the transistor\'s internal base impedance $Z_b$. Because $R_B$ is typically much larger than $Z_b$, $Z_i$ is usually very close to $Z_b$.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o = R_C || r_o',
            substituted: `Z_o = ${params.RC}\\text{k} || ${params.ro}\\text{k}`,
            result: `Z_o = ${fmt(Zo)} \\,\\Omega`,
            description: 'Looking back into the collector terminal with the input signal set to zero, the total output impedance is the parallel combination of the collector resistor $R_C$ and the transistor\'s internal output resistance $r_o$ (caused by the Early Effect). If $r_o \\ge 10R_C$, it is often approximated simply as $R_C$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = -\\frac{R_C || r_o}{r_e} = -\\frac{Z_o}{r_e}',
            substituted: `A_v = -\\frac{${fmt(Zo / 1000)}\\text{k}}{${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'The voltage gain is the ratio of the output voltage to the input voltage. The negative sign is extremely important: it mathematically represents the $180^\\circ$ phase inversion characteristic of the common-emitter amplifier. As the input base voltage goes positive, collector current increases, increasing the voltage drop across $R_C$, which drives the collector voltage (output) down.'
        }
    ];

    // === AC WAVEFORM PLOT ===
    // Generate points for 2 full cycles of the sine wave
    const period = 1 / freq;
    const t_max = 2 * period;
    const num_points = 100;

    const timePoints: number[] = [];
    const viPoints: number[] = [];
    const voPoints: number[] = [];

    for (let i = 0; i <= num_points; i++) {
        const t = (i / num_points) * t_max;
        timePoints.push(t);
        // Vi = Vp * sin(wt)
        const vi_t = Vi_peak * Math.sin(2 * Math.PI * freq * t);
        // Vo = Av * Vi_peak * sin(wt)
        const vo_t = Av * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000); // Convert back to mV for easier viewing
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms",
            title: "AC Input and Output Waveforms",
            xLabel: "Time (ms)",
            yLabel: "Voltage (mV)",
            data: [
                {
                    name: "Input (V_i)",
                    points: timePoints.map((t, i) => ({ x: t * 1000, y: viPoints[i] })) // Time mapped to ms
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