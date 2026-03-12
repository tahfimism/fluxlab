/**
 * BJT Common-Emitter Bypassed Emitter-Bias Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeBypassedEmitterBiasAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_bypassed_emitter_bias_amplifier_ac',
    name: 'CE Bypassed Emitter-Bias Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier where the emitter resistor is bypassed by a capacitor, retaining DC bias stability while restoring high AC voltage gain.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 20, min: 1, max: 50, step: 0.1 },
        { id: 'RB', type: 'resistor', label: 'R_B', unit: 'kΩ', value: 470, min: 10, max: 2000, step: 1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 0.56, min: 0.01, max: 10, step: 0.01 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 120, min: 10, max: 400, step: 1 },
        { id: 'ro', type: 'parameter', label: 'r_o', unit: 'kΩ', value: 50, min: 1, max: 200, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 2, min: 0.1, max: 100, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'This Common-Emitter configuration includes an emitter resistor ($R_E$) for DC stability, but crucially adds a bypass capacitor ($C_E$) in parallel with it. For DC analysis (zero frequency), the capacitor acts as an open circuit, meaning $R_E$ sets the quiescent operating point. For AC analysis (operating frequency), the capacitor acts as a short circuit, bypassing $R_E$ entirely and connecting the emitter directly to AC ground.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: '1. **DC Sources Shorted:** $V_{CC}$ is tied to AC ground, placing $R_B$ and $R_C$ in parallel with the transistor input and output loops.\n2. **Capacitors Shorted:** Input/output coupling capacitors act as shorts. Most importantly, the bypass capacitor $C_E$ acts as a short circuit directly across $R_E$.\n3. **Emitter Grounded:** Because $C_E$ provides a 0-ohm path to ground for AC signals, the current completely bypasses the physical resistor $R_E$. Therefore, $R_E$ is entirely removed from the small-signal model, making the AC equivalent circuit identical to the standard Fixed-Bias configuration.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** Offers the best of both worlds. The presence of $R_E$ in the DC model provides excellent bias stability against temperature and $\\beta$ variations. Bypassing $R_E$ in the AC model completely restores the high voltage amplification ($A_v$) that is lost in unbypassed circuits.\n\n**Disadvantages:** It requires an extra capacitor, which takes up space and adds cost. Furthermore, compared to the unbypassed version, the input impedance ($Z_i$) drops back down significantly because the swamping effect of $R_E$ is removed.'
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

export const bjtCeBypassedEmitterBiasAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const RB = params.RB * 1e3; // kΩ → Ω
    const RC = params.RC * 1e3;
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const ro = params.ro * 1e3;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS ===
    // Capacitor is OPEN for DC. RE is active.
    const Ib = (VCC - VBE) / (RB + (beta + 1) * RE);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    const Vce = VCC - Ic * RC - Ie * RE;

    // === AC SMALL SIGNAL PARAMETERS ===
    // Capacitor is SHORT for AC. RE is bypassed (0 ohms).
    const re = 0.026 / Ie; // 26mV / Ie

    // Base impedance: Zb = beta*re (Because RE is bypassed to ground)
    const Zb = beta * re;

    // Total Input Impedance: RB || Zb
    const Zi = (RB * Zb) / (RB + Zb);

    // Total Output Impedance: RC || ro
    const Zo = (RC * ro) / (RC + ro);

    // Voltage Gain: Av = -Zo / re
    const Av = -Zo / re;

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
            description: 'During DC analysis, the bypass capacitor $C_E$ acts as an open circuit. The current must flow through $R_E$, which provides negative feedback to stabilize the DC Q-point against variations in $\\beta$. We need $I_E$ to find the dynamic junction resistance.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'The intrinsic AC resistance of the forward-biased junction. Thanks to $R_E$ stabilizing the DC emitter current, this $r_e$ value will be highly reliable.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b = \\beta r_e',
            substituted: `Z_b = ${beta} \\cdot ${fmt(re)}`,
            result: `Z_b = ${fmt(Zb)} \\,\\Omega`,
            description: 'Because the bypass capacitor $C_E$ provides a short-circuit path to AC ground, the signal completely bypasses the physical resistor $R_E$. Therefore, looking into the base, the input signal only "sees" the dynamic resistance $\\beta r_e$. The impedance is much lower here compared to an unbypassed circuit.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_B || Z_b',
            substituted: `Z_i = ${params.RB}\\text{k} || ${fmt(Zb / 1000)}\\text{k}`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'The overall input impedance includes the biasing resistor $R_B$ connected to AC ground (since $V_{CC}$ is shorted) placed in parallel with the transistor base impedance $Z_b$.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o = R_C || r_o',
            substituted: `Z_o = ${params.RC}\\text{k} || ${params.ro}\\text{k}`,
            result: `Z_o = ${fmt(Zo)} \\,\\Omega`,
            description: 'Looking into the collector terminal, the total AC output impedance is the parallel combination of the physical collector resistor $R_C$ and the internal transistor resistance $r_o$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = -\\frac{R_C || r_o}{r_e} = -\\frac{Z_o}{r_e}',
            substituted: `A_v = -\\frac{${fmt(Zo / 1000)}\\text{k}}{${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'Because $R_E$ has been successfully bypassed, the degenerative feedback is removed in the AC domain. The voltage gain formula returns to the massive $-Z_o/r_e$ ratio seen in fixed-bias amplifiers, while keeping the inverted phase ($180^\\circ$ shift) intact.'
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
            id: "ac_waveforms_bypassed",
            title: "Oscilloscope: High Gain Inverted Waveforms",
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