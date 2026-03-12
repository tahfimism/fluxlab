/**
 * BJT Cascaded System Amplifier Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCascadedSystemAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_cascaded_system_ac',
    name: 'Cascaded RC-Coupled Amplifier (AC)',
    category: 'ac_analysis',
    description: 'A two-stage RC-coupled common-emitter amplifier system demonstrating how inter-stage loading affects the individual and overall voltage gains.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 18, min: 1, max: 50, step: 0.1 },
        { id: 'R1', type: 'resistor', label: 'R_1', unit: 'kΩ', value: 33, min: 1, max: 1000, step: 1 },
        { id: 'R2', type: 'resistor', label: 'R_2', unit: 'kΩ', value: 10, min: 0.1, max: 500, step: 0.1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 3.3, min: 0.1, max: 50, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1, min: 0.1, max: 20, step: 0.1 },
        { id: 'RL', type: 'resistor', label: 'R_L', unit: 'kΩ', value: 4.7, min: 0.1, max: 100, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 150, min: 10, max: 400, step: 1 },
        { id: 'ro', type: 'parameter', label: 'r_o', unit: 'kΩ', value: 50, min: 1, max: 200, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 0.1, min: 0.01, max: 10, step: 0.01 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'A cascaded system connects the output of one amplifier stage directly into the input of the next stage using an RC coupling network. In this specific model, we are chaining two identical Common-Emitter Voltage-Divider stages together, terminating in a final load resistor $R_L$. Connecting stages in series dramatically multiplies the overall voltage gain of the system.'
        },
        {
            title: 'AC Inter-Stage Loading',
            content: 'The most critical concept in cascaded design is "loading." The voltage gain of the first stage ($A_{v1}$) cannot be calculated in isolation. The AC output signal of Stage 1 "sees" the input impedance of Stage 2 ($Z_{i2}$) as a parallel load to ground. Therefore, $Z_{i2}$ must be placed in parallel with $R_{C1}$ to calculate the true, loaded gain of the first stage.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** Cascading allows designers to achieve exceptionally high voltage gains ($A_{vT} = A_{v1} \\cdot A_{v2}$) that are impossible to obtain with a single transistor. Furthermore, since each CE stage inherently provides a $180^\\circ$ phase inversion, two cascaded stages result in a $360^\\circ$ shift, meaning the final output is back in-phase with the input.\n\n**Disadvantages:** High gain systems are prone to noise amplification and require meticulous biasing. The coupling capacitors also create multiple high-pass filter characteristics that can degrade low-frequency response.'
        }
    ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'R1', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R1).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R1', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R1).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'R2', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R2).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R2', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R2).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RC', direction: 'increase', messages: ["Increases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to saturation (lower Vce/Vds).","In AC analysis, this generally increases the magnitude of the voltage gain (|Av|) but also increases output impedance (Zout)."] },
    { paramId: 'RC', direction: 'decrease', messages: ["Decreases the voltage drop across the collector/drain resistor (RC).","Shifts the Q-point closer to cutoff, providing more voltage headroom.","In AC analysis, this reduces the voltage gain (|Av|) and decreases output impedance (Zout)."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
    { paramId: 'RL', direction: 'increase', messages: ["Reduces the loading effect on the amplifier output.","Increases the effective AC voltage gain closer to the unloaded or open-circuit gain.","Allows for a larger output voltage swing without clipping."] },
    { paramId: 'RL', direction: 'decrease', messages: ["Increases the loading effect on the amplifier output.","Decreases the effective AC voltage gain as more signal is dropped across the internal output impedance.","May cause premature signal clipping or distortion if the load draws too much current."] },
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

export const bjtCascadedSystemAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const R1 = params.R1 * 1e3; // kΩ → Ω
    const R2 = params.R2 * 1e3;
    const RC = params.RC * 1e3;
    const RE = params.RE * 1e3;
    const RL = params.RL * 1e3;
    const beta = params.beta;
    const ro = params.ro * 1e3;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS (Assuming identical identical stages for simplicity) ===
    const RTh = (R1 * R2) / (R1 + R2);
    const ETh = (R2 * VCC) / (R1 + R2);

    const Ib = (ETh - VBE) / (RTh + (beta + 1) * RE);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    const Vce = VCC - Ic * RC - Ie * RE;

    // === AC SMALL SIGNAL PARAMETERS ===
    const re = 0.026 / Ie; // 26mV / Ie
    const Zb = beta * re;

    // Input Impedance of individual stage
    const Zi = (RTh * Zb) / (RTh + Zb);

    // Stage 1 is loaded by the input impedance of Stage 2 (Zi2 = Zi)
    const Z_load1 = Zi;
    const R_out_stage1 = 1 / ((1 / RC) + (1 / ro) + (1 / Z_load1));
    const Av1 = -R_out_stage1 / re;

    // Stage 2 is loaded by the final load resistor (RL)
    const Z_load2 = RL;
    const R_out_stage2 = 1 / ((1 / RC) + (1 / ro) + (1 / Z_load2));
    const Av2 = -R_out_stage2 / re;

    // Total System Gain
    const AvT = Av1 * Av2;

    // Total Input and Output Impedance
    const ZiT = Zi; // Looking into the first stage
    const ZoT = (RC * ro) / (RC + ro); // Looking back into the final stage (unloaded)

    // Total Current Gain (AiT = -AvT * (ZiT / RL) strictly following textbook magnitude definitions)
    const AiT = AvT * (ZiT / RL);

    const Vo_peak = AvT * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'Assuming both stages are identical and properly biased, they share the same quiescent emitter current. We calculate the intrinsic AC dynamic resistance of the base-emitter diode for use in the small-signal model.'
        },
        {
            label: 'Stage Input Impedance ($Z_{i1} = Z_{i2}$)',
            latex: 'Z_i = R_1 || R_2 || \\beta r_e',
            substituted: `Z_i = ${fmt(RTh / 1000)}\\text{k} || (${beta} \\cdot ${fmt(re)})`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'We calculate the standard input impedance for each individual stage. Crucially, the input impedance of the second stage ($Z_{i2}$) acts as the parallel AC load for the output of the first stage.'
        },
        {
            label: 'Loaded Voltage Gain: Stage 1 ($A_{v1}$)',
            latex: 'A_{v1} = -\\frac{R_{C1} || r_{o1} || Z_{i2}}{r_{e1}}',
            substituted: `A_{v1} = -\\frac{${params.RC}\\text{k} || ${params.ro}\\text{k} || ${fmt(Zi / 1000)}\\text{k}}{${fmt(re)}}`,
            result: `A_{v1} = ${fmt(Av1)}`,
            description: 'The gain of the first stage is heavily diminished because its output must drive the relatively low input impedance ($Z_{i2}$) of the second stage. This is known as inter-stage loading.'
        },
        {
            label: 'Loaded Voltage Gain: Stage 2 ($A_{v2}$)',
            latex: 'A_{v2} = -\\frac{R_{C2} || r_{o2} || R_L}{r_{e2}}',
            substituted: `A_{v2} = -\\frac{${params.RC}\\text{k} || ${params.ro}\\text{k} || ${params.RL}\\text{k}}{${fmt(re)}}`,
            result: `A_{v2} = ${fmt(Av2)}`,
            description: 'The second stage is not loaded by another transistor, but rather by the final physical load resistor $R_L$ connected to the output terminals.'
        },
        {
            label: 'Total System Voltage Gain ($A_{vT}$)',
            latex: 'A_{vT} = A_{v1} \\cdot A_{v2}',
            substituted: `A_{vT} = (${fmt(Av1)}) \\cdot (${fmt(Av2)})`,
            result: `A_{vT} = ${fmt(AvT)}`,
            description: 'The overall voltage gain of the cascaded system is the product of the individual loaded gains. Because each stage provides a negative (inverted) gain, multiplying two negatives yields a massive positive gain, meaning the final output waveform is perfectly in-phase with the input.'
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
        // Positive AvT means the final output is restored to in-phase
        const vo_t = AvT * Vi_peak * Math.sin(2 * Math.PI * freq * t);

        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_cascaded",
            title: "Oscilloscope: Cascaded System Amplification",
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
            ZiT: fmt(ZiT),
            ZoT: fmt(ZoT),
            Av1: fmt(Av1),
            Av2: fmt(Av2),
            AvT: fmt(AvT),
            AiT: fmt(AiT)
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