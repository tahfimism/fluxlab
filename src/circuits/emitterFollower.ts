/**
 * Emitter Follower (Common-Collector) Amplifier
 * DC bias, gain ≈ 1, impedance analysis.
 */
import { CircuitTemplate, SolverFn, SolverOutput, DerivationStep, FrequencyPoint, TransientPoint } from '@/types/circuit';

export const emitterFollowerTemplate: CircuitTemplate = {
  circuit_id: 'emitter_follower',
  name: 'Emitter Follower (CC)',
  category: 'analog_amplifier',
  description: 'Common-collector amplifier with high input impedance and unity voltage gain',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'R1', type: 'resistor', label: 'R₁', unit: 'kΩ', value: 47, min: 1, max: 200, step: 1 },
    { id: 'R2', type: 'resistor', label: 'R₂', unit: 'kΩ', value: 10, min: 1, max: 200, step: 1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'RL', type: 'resistor', label: 'R_L', unit: 'kΩ', value: 10, min: 0.1, max: 100, step: 0.1, optional: true, enabled: true },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
    { id: 'C1', type: 'capacitor', label: 'C₁ (input)', unit: 'µF', value: 10, min: 0.1, max: 100, step: 0.1, optional: true, enabled: true },
    { id: 'C2', type: 'capacitor', label: 'C₂ (output)', unit: 'µF', value: 10, min: 0.1, max: 100, step: 0.1, optional: true, enabled: true },
  ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: true },
  configExplanation: [
    { title: 'Circuit Overview', content: 'The emitter follower (common-collector) provides near-unity voltage gain with very high input impedance and low output impedance, making it ideal as a buffer stage between high-impedance sources and low-impedance loads.' },
    { title: 'Voltage Gain', content: 'Gain is slightly less than 1: A_v = R_E∥R_L / (r_e + R_E∥R_L). The output follows the input — hence "follower." No phase inversion occurs.' },
    { title: 'Impedance Transformation', content: 'Z_in is very high (β × R_E), while Z_out is very low (r_e ∥ R_E/β). This impedance transformation is the primary purpose of this configuration.' },
  ],
  insights: [
    { paramId: 'VCC', direction: 'increase', messages: ["Raises the DC load line, increasing quiescent Vce/Vds.","Provides more output voltage swing headroom before saturation.","Increases overall power dissipation in the circuit."] },
    { paramId: 'VCC', direction: 'decrease', messages: ["Lowers the DC load line, reducing Vce/Vds headroom.","Increases the likelihood of the output signal clipping prematurely.","Decreases overall power consumption."] },
    { paramId: 'R1', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R1).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R1', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R1).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'R2', direction: 'increase', messages: ["Increases the resistance in the base biasing network (R2).","Decreases the base current (Ib), shifting the Q-point closer to cutoff.","Collector current (Ic) drops, causing quiescent Vce to increase."] },
    { paramId: 'R2', direction: 'decrease', messages: ["Decreases the resistance in the base biasing network (R2).","Increases the base current (Ib), shifting the Q-point closer to saturation.","Collector current (Ic) rises, causing quiescent Vce to decrease."] },
    { paramId: 'RE', direction: 'increase', messages: ["Increases negative DC feedback from the emitter/source resistor (RE).","Improves Q-point stability against temperature and beta/gm variations.","Decreases collector/drain current. If unbypassed, it severely reduces AC voltage gain while significantly increasing input impedance."] },
    { paramId: 'RE', direction: 'decrease', messages: ["Reduces negative DC feedback from the emitter/source resistor (RE).","Makes the Q-point more sensitive to parameter variations.","Increases collector/drain current. If unbypassed, it increases AC voltage gain but lowers input impedance."] },
    { paramId: 'RL', direction: 'increase', messages: ["Reduces the loading effect on the amplifier output.","Increases the effective AC voltage gain closer to the unloaded or open-circuit gain.","Allows for a larger output voltage swing without clipping."] },
    { paramId: 'RL', direction: 'decrease', messages: ["Increases the loading effect on the amplifier output.","Decreases the effective AC voltage gain as more signal is dropped across the internal output impedance.","May cause premature signal clipping or distortion if the load draws too much current."] },
    { paramId: 'beta', direction: 'increase', messages: ["Increases the DC current gain of the transistor.","For a given base current, collector current (Ic) increases, pushing the Q-point higher.","Increases AC input impedance (Zin) and may slightly increase voltage gain."] },
    { paramId: 'beta', direction: 'decrease', messages: ["Decreases the DC current gain of the transistor.","Collector current (Ic) drops, pulling the Q-point lower and potentially towards cutoff.","Decreases AC input impedance (Zin)."] },
    { paramId: 'C1', direction: 'increase', messages: ["Increases the capacitance of C1.","Lowers the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit."] },
    { paramId: 'C1', direction: 'decrease', messages: ["Decreases the capacitance of C1.","Increases the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency upward, reducing the low-frequency response."] },
    { paramId: 'C2', direction: 'increase', messages: ["Increases the capacitance of C2.","Lowers the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit."] },
    { paramId: 'C2', direction: 'decrease', messages: ["Decreases the capacitance of C2.","Increases the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency upward, reducing the low-frequency response."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const emitterFollowerSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const R1 = params.R1 * 1e3;
  const R2 = params.R2 * 1e3;
  const RE = params.RE * 1e3;
  const RL = options.RL !== false ? params.RL * 1e3 : Infinity;
  const beta = params.beta;
  const VBE = 0.7;
  const VT = 0.026;
  const rlEnabled = options.RL !== false;

  // DC Bias
  const Vth = VCC * R2 / (R1 + R2);
  const Rth = (R1 * R2) / (R1 + R2);
  const Ib = (Vth - VBE) / (Rth + (beta + 1) * RE);
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Ve = Ie * RE;
  const Vce = VCC - Ve;

  // Small signal
  const gm = Ic / VT;
  const r_pi = beta / gm;
  const re = VT / Ie;
  const RE_eff = rlEnabled ? (RE * RL) / (RE + RL) : RE;

  // Gain ≈ RE_eff / (re + RE_eff) ≈ 1
  const Av_midband = RE_eff / (re + RE_eff);
  const Zin_base = r_pi + (beta + 1) * RE_eff;
  const Zin = (Rth * Zin_base) / (Rth + Zin_base);
  const Zout = (re * RE) / (re + RE); // simplified

  const derivation: DerivationStep[] = [
    { label: 'Thévenin Voltage', latex: 'V_{th} = V_{CC} \\cdot \\frac{R_2}{R_1 + R_2}', substituted: `V_{th} = ${VCC} \\cdot \\frac{${params.R2}k}{${params.R1}k + ${params.R2}k}`, result: `V_{th} = ${fmt(Vth)} \\text{ V}` },
    { label: 'Base Current', latex: 'I_B = \\frac{V_{th} - V_{BE}}{R_{th} + (\\beta+1)R_E}', substituted: `I_B = \\frac{${fmt(Vth)} - 0.7}{${fmt(Rth)} + ${beta+1} \\cdot ${fmt(RE)}}`, result: `I_B = ${fmt(Ib*1e6)} \\text{ µA}` },
    { label: 'Collector Current', latex: 'I_C = \\beta I_B', substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)}`, result: `I_C = ${fmt(Ic*1e3)} \\text{ mA}` },
    { label: 'Emitter Voltage', latex: 'V_E = I_E R_E', substituted: `V_E = ${fmtE(Ie)} \\cdot ${fmt(RE)}`, result: `V_E = ${fmt(Ve)} \\text{ V}` },
    { label: 'Voltage Gain', latex: 'A_v = \\frac{R_E \\| R_L}{r_e + R_E \\| R_L}', substituted: `A_v = \\frac{${fmt(RE_eff)}}{${fmt(re)} + ${fmt(RE_eff)}}`, result: `A_v = ${fmt(Av_midband)} \\approx 1` },
    { label: 'Input Impedance', latex: 'Z_{in} = R_{th} \\| [r_\\pi + (\\beta+1)(R_E \\| R_L)]', result: `Z_{in} = ${fmt(Zin)} \\text{ Ω} = ${fmt(Zin/1e3)} \\text{ kΩ}` },
  ];

  // Frequency response (simple high-pass from coupling caps)
  const freqPoints = 200;
  const frequency_response: FrequencyPoint[] = [];
  for (let i = 0; i < freqPoints; i++) {
    const f = 1 * Math.pow(1e7, i / (freqPoints - 1));
    const w = 2 * Math.PI * f;
    let mag = Av_midband;
    if (options.C1 !== false) {
      const fp = 1 / (2 * Math.PI * params.C1 * 1e-6 * (1e3 + Zin));
      const ratio = f / fp;
      mag *= ratio / Math.sqrt(1 + ratio * ratio);
    }
    frequency_response.push({
      frequency: f,
      magnitude_db: 20 * Math.log10(Math.max(Math.abs(mag), 1e-10)),
      phase_deg: mag >= 0 ? 0 : -180,
    });
  }

  // Transient
  const transient: TransientPoint[] = [];
  for (let i = 0; i < 300; i++) {
    const t = i / 3e5;
    const v_in = 100 * Math.sin(2 * Math.PI * 1000 * t);
    transient.push({ time: t * 1e3, v_in, v_out: v_in * Av_midband });
  }

  return {
    dc_bias: { Vth: fmt(Vth), Ib: fmt(Ib*1e6), Ic: fmt(Ic*1e3), Ie: fmt(Ie*1e3), Vce: fmt(Vce), Ve: fmt(Ve) },
    small_signal: { gm: fmt(gm*1e3), r_pi: fmt(r_pi), Av_midband: fmt(Av_midband), Zin: fmt(Zin), Zout: fmt(Zout) },
    frequency_response,
    ic_vce_curves: [],
    transient,
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic*1e3) },
  };
};
