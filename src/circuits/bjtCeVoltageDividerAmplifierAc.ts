/**
 * BJT Common-Emitter Voltage-Divider Bias Configuration (AC)
 * Chapter 5: BJT AC Analysis
 */
import { CircuitTemplate, SolverFn, DerivationStep, XYPlot } from '@/types/circuit';

export const bjtCeVoltageDividerAmplifierAcTemplate: CircuitTemplate = {
    circuit_id: 'bjt_ce_voltage_divider_amplifier_ac',
    name: 'Common-Emitter Voltage-Divider Amplifier (AC)',
    category: 'ac_analysis',
    description: 'An AC amplifier utilizing a voltage-divider network to achieve an exceptionally stable DC Q-point and, consequently, a highly stable AC voltage gain.',
    components: [
        { id: 'VCC', type: 'voltage_source', label: 'V_{CC}', unit: 'V', value: 22, min: 1, max: 50, step: 0.1 },
        { id: 'R1', type: 'resistor', label: 'R_1', unit: 'kΩ', value: 56, min: 1, max: 1000, step: 1 },
        { id: 'R2', type: 'resistor', label: 'R_2', unit: 'kΩ', value: 8.2, min: 0.1, max: 500, step: 0.1 },
        { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 6.8, min: 0.1, max: 50, step: 0.1 },
        { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1.5, min: 0.1, max: 20, step: 0.1 },
        { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 90, min: 10, max: 400, step: 1 },
        { id: 'ro', type: 'parameter', label: 'r_o', unit: 'kΩ', value: 50, min: 1, max: 200, step: 1 },
        { id: 'VBE', type: 'parameter', label: 'V_{BE}', unit: 'V', value: 0.7, min: 0.3, max: 1.2, step: 0.1 },
        { id: 'Vi', type: 'voltage_source', label: 'V_i (Peak)', unit: 'mV', value: 2, min: 0.1, max: 100, step: 0.1 },
        { id: 'freq', type: 'parameter', label: 'Frequency', unit: 'kHz', value: 1, min: 0.1, max: 100, step: 0.1 }
    ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: false, custom_plots: true },
    configExplanation: [
        {
            title: 'Configuration Characteristics',
            content: 'In the AC domain, the Voltage-Divider Bias configuration operates as a standard Common-Emitter amplifier. The input AC signal is injected at the base, and the amplified output is extracted from the collector. It provides a $180^\\circ$ phase inversion and significant voltage gain. Because the DC bias of this network is practically independent of transistor $\\beta$, the resulting AC parameters (which depend heavily on the DC current) are also incredibly stable.'
        },
        {
            title: 'AC Equivalent Circuit Rules',
            content: 'Applying the Superposition Theorem for small-signal AC analysis:\n\n1. **DC Sources Shorted:** The supply $V_{CC}$ is replaced with a short to ground. This crucially places $R_1$ in parallel with $R_2$ from the perspective of the AC input signal.\n2. **Capacitors Shorted:** The coupling capacitors and the emitter bypass capacitor ($C_E$) are treated as short circuits at mid-band frequencies.\n3. **Emitter Grounded:** Because $C_E$ shorts $R_E$ to ground in the AC model, $R_E$ is removed from the AC equations entirely, leaving the emitter directly grounded for the small-signal model.'
        },
        {
            title: 'Advantages & Disadvantages',
            content: '**Advantages:** Unmatched stability. Because $I_E$ is firmly locked in place by the external voltage divider, the dynamic resistance $r_e$ remains constant even if the transistor is replaced or the temperature changes. This guarantees a highly predictable voltage gain ($A_v$).\n\n**Disadvantages:** The primary drawback is a reduction in input impedance ($Z_i$). Because $V_{CC}$ becomes AC ground, $R_1$ is brought down in parallel with $R_2$ and the transistor base impedance ($Z_b$). This parallel combination significantly lowers the overall resistance the input signal source "sees", which could load down preceding stages.'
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

export const bjtCeVoltageDividerAmplifierAcSolver: SolverFn = (params, options) => {
    const VCC = params.VCC;
    const R1 = params.R1 * 1e3; // kΩ → Ω
    const R2 = params.R2 * 1e3;
    const RC = params.RC * 1e3;
    const RE = params.RE * 1e3;
    const beta = params.beta;
    const ro = params.ro * 1e3;
    const VBE = params.VBE;
    const Vi_peak = params.Vi / 1000; // mV → V
    const freq = params.freq * 1e3;   // kHz → Hz

    // === DC BIAS (Exact Thevenin Method) ===
    const RTh = (R1 * R2) / (R1 + R2);
    const ETh = (R2 * VCC) / (R1 + R2);

    const Ib = (ETh - VBE) / (RTh + (beta + 1) * RE);
    const Ic = beta * Ib;
    const Ie = (beta + 1) * Ib;
    const Vce = VCC - Ic * RC - Ie * RE;

    // === AC SMALL SIGNAL PARAMETERS ===
    // Assuming RE is fully bypassed by a capacitor for standard maximum gain operation
    const re = 0.026 / Ie;
    const Zb = beta * re;

    // Total Input Impedance: R1 || R2 || Zb
    const R_prime = RTh; // R1 || R2 is mathematically identical to RTh
    const Zi = (R_prime * Zb) / (R_prime + Zb);

    // Total Output Impedance: RC || ro
    const Zo = (RC * ro) / (RC + ro);

    // Voltage Gain: Av = - (RC || ro) / re
    const Av = -Zo / re;

    // Current Gain: Ai = - Av * (Zi / RC)
    const Ai = -Av * (Zi / RC);

    const Vo_peak = Av * Vi_peak;

    // === DERIVATION STEPS ===
    const derivation: DerivationStep[] = [
        {
            label: 'DC Equivalent & Thevenin Conversion',
            latex: 'E_{Th} = \\frac{R_2 V_{CC}}{R_1 + R_2}, \\quad R_{Th} = R_1 || R_2',
            substituted: `E_{Th} = \\frac{${params.R2}\\text{k} \\cdot ${VCC}}{${params.R1}\\text{k} + ${params.R2}\\text{k}}`,
            result: `E_{Th} = ${fmt(ETh)}\\text{ V}, \\quad R_{Th} = ${fmt(RTh / 1000)}\\text{ k}\\Omega`,
            description: 'The first step of any AC analysis is establishing the DC operating point. We use the exact Thevenin equivalent circuit looking into the base to ensure high accuracy regardless of the device\'s $\\beta$ value.'
        },
        {
            label: 'DC Emitter Current ($I_E$)',
            latex: 'I_E = (\\beta + 1) \\frac{E_{Th} - V_{BE}}{R_{Th} + (\\beta + 1)R_E}',
            substituted: `I_E = (${beta} + 1) \\frac{${fmt(ETh)} - ${VBE}}{${fmt(RTh / 1000)}\\text{k} + (${beta} + 1)${params.RE}\\text{k}}`,
            result: `I_E = ${fmt(Ie * 1e3)} \\text{ mA}`,
            description: 'The DC emitter current dictates the internal AC resistance of the transistor. Because $I_E$ in a voltage-divider circuit is relatively immune to $\\beta$ shifts, our upcoming AC parameters will inherit this highly desirable stability.'
        },
        {
            label: 'Dynamic Emitter Resistance ($r_e$)',
            latex: 'r_e = \\frac{26 \\text{ mV}}{I_E}',
            substituted: `r_e = \\frac{26 \\text{ mV}}{${fmt(Ie * 1e3)} \\text{ mA}}`,
            result: `r_e = ${fmt(re)} \\,\\Omega`,
            description: 'This is the fundamental AC parameter of the BJT equivalent circuit. It represents the dynamic resistance of the forward-biased base-emitter diode junction at room temperature.'
        },
        {
            label: 'Transistor Input Impedance ($Z_b$)',
            latex: 'Z_b = \\beta r_e',
            substituted: `Z_b = ${beta} \\cdot ${fmt(re)}`,
            result: `Z_b = ${fmt(Zb)} \\,\\Omega`,
            description: 'Looking directly into the base terminal, the small $r_e$ resistance is magnified by the current gain $\\beta$. Because we assume the emitter resistor $R_E$ is fully bypassed by a capacitor, it is shorted to AC ground and does not appear in this specific AC equation.'
        },
        {
            label: 'Total Input Impedance ($Z_i$)',
            latex: 'Z_i = R_1 || R_2 || Z_b = R_{Th} || Z_b',
            substituted: `Z_i = ${fmt(RTh / 1000)}\\text{k} || ${fmt(Zb / 1000)}\\text{k}`,
            result: `Z_i = ${fmt(Zi)} \\,\\Omega`,
            description: 'When the DC supply $V_{CC}$ is "turned off" (shorted to ground) for the AC superposition analysis, the top of $R_1$ connects to ground. This puts $R_1$ in parallel with $R_2$. Note that this parallel combination actively lowers the total input impedance $Z_i$ compared to just the transistor base impedance $Z_b$.'
        },
        {
            label: 'Output Impedance ($Z_o$)',
            latex: 'Z_o = R_C || r_o',
            substituted: `Z_o = ${params.RC}\\text{k} || ${params.ro}\\text{k}`,
            result: `Z_o = ${fmt(Zo)} \\,\\Omega`,
            description: 'Looking into the collector terminal, the total output impedance is determined by the parallel combination of the physical external load resistor $R_C$ and the transistor\'s internal output resistance $r_o$.'
        },
        {
            label: 'Voltage Gain ($A_v$)',
            latex: 'A_v = -\\frac{R_C || r_o}{r_e} = -\\frac{Z_o}{r_e}',
            substituted: `A_v = -\\frac{${fmt(Zo / 1000)}\\text{k}}{${fmt(re)}}`,
            result: `A_v = ${fmt(Av)}`,
            description: 'The voltage gain is mathematically the ratio of the output impedance to the input emitter resistance. The negative sign signifies a $180^\\circ$ phase shift: as the input signal swings positive, the output waveform swings negative.'
        }
    ];

    // === AC WAVEFORM PLOT ===
    const period = 1 / freq;
    const t_max = 2 * period; // Show exactly 2 cycles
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

        // Store in mV for cleaner oscilloscope viewing
        viPoints.push(vi_t * 1000);
        voPoints.push(vo_t * 1000);
    }

    const xy_plots: XYPlot[] = [
        {
            id: "ac_waveforms_vd",
            title: "Oscilloscope: Input vs Output Waveforms (Inverted)",
            xLabel: "Time (ms)",
            yLabel: "Voltage (mV)",
            data: [
                {
                    name: "Input (V_i)",
                    points: timePoints.map((t, i) => ({ x: t * 1000, y: viPoints[i] })) // Map time to ms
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
            RTh: fmt(RTh),
            ETh: fmt(ETh),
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
        operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
    };
};