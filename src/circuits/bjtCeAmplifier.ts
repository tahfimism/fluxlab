/**
 * BJT Voltage-Divider Common-Emitter Amplifier
 * Full DC bias, small-signal analysis, frequency response.
 */
import { CircuitTemplate, SolverFn, SolverOutput, DerivationStep, FrequencyPoint, IcVcePoint, TransientPoint } from '@/types/circuit';

export const bjtCeTemplate: CircuitTemplate = {
  circuit_id: 'bjt_voltage_divider_ce',
  name: 'BJT CE Amplifier',
  category: 'analog_amplifier',
  description: 'Voltage-divider biased common-emitter amplifier with optional bypass capacitor',
  components: [
    { id: 'VCC', type: 'voltage_source', label: 'V_CC', unit: 'V', value: 12, min: 3, max: 30, step: 0.5 },
    { id: 'R1', type: 'resistor', label: 'R₁', unit: 'kΩ', value: 47, min: 1, max: 200, step: 1 },
    { id: 'R2', type: 'resistor', label: 'R₂', unit: 'kΩ', value: 10, min: 1, max: 200, step: 1 },
    { id: 'RC', type: 'resistor', label: 'R_C', unit: 'kΩ', value: 2.2, min: 0.1, max: 50, step: 0.1 },
    { id: 'RE', type: 'resistor', label: 'R_E', unit: 'kΩ', value: 1, min: 0.1, max: 50, step: 0.1 },
    { id: 'RL', type: 'resistor', label: 'R_L', unit: 'kΩ', value: 10, min: 0.1, max: 100, step: 0.1, optional: true, enabled: true },
    { id: 'beta', type: 'parameter', label: 'β', unit: '', value: 100, min: 20, max: 500, step: 1 },
    { id: 'CE', type: 'capacitor', label: 'C_E (bypass)', unit: 'µF', value: 100, min: 0.1, max: 1000, step: 1, optional: true, enabled: true },
    { id: 'C1', type: 'capacitor', label: 'C₁ (input)', unit: 'µF', value: 10, min: 0.1, max: 100, step: 0.1, optional: true, enabled: true },
    { id: 'C2', type: 'capacitor', label: 'C₂ (output)', unit: 'µF', value: 10, min: 0.1, max: 100, step: 0.1, optional: true, enabled: true },
  ],
  analysis: { dc_bias: true, small_signal: true, frequency_response: true },
  configExplanation: [
    { title: 'Circuit Overview', content: 'The voltage-divider biased CE amplifier uses R₁ and R₂ to set a stable DC operating point independent of β. The emitter resistor R_E provides negative feedback for thermal stability.' },
    { title: 'Bypass Capacitor (C_E)', content: 'When enabled, C_E shorts R_E at signal frequencies, dramatically increasing midband gain from A_v ≈ -R_C/R_E to A_v ≈ -g_m·R_C. The tradeoff is reduced stability and bandwidth.' },
    { title: 'Coupling Capacitors', content: 'C₁ and C₂ block DC while passing AC signals. They create high-pass poles that define the lower cutoff frequency. Larger values push the pole to lower frequencies.' },
    { title: 'Load Resistor (R_L)', content: 'R_L in parallel with R_C reduces the effective collector resistance, lowering voltage gain. Toggle to see the unloaded vs loaded gain difference.' },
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
    { paramId: 'CE', direction: 'increase', messages: ["Increases the capacitance of CE.","Lowers the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit."] },
    { paramId: 'CE', direction: 'decrease', messages: ["Decreases the capacitance of CE.","Increases the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency upward, reducing the low-frequency response."] },
    { paramId: 'C1', direction: 'increase', messages: ["Increases the capacitance of C1.","Lowers the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit."] },
    { paramId: 'C1', direction: 'decrease', messages: ["Decreases the capacitance of C1.","Increases the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency upward, reducing the low-frequency response."] },
    { paramId: 'C2', direction: 'increase', messages: ["Increases the capacitance of C2.","Lowers the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit."] },
    { paramId: 'C2', direction: 'decrease', messages: ["Decreases the capacitance of C2.","Increases the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency upward, reducing the low-frequency response."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));
const fmtE = (v: number) => v.toExponential(3);

export const bjtCeSolver: SolverFn = (params, options) => {
  const VCC = params.VCC;
  const R1 = params.R1 * 1e3;   // kΩ → Ω
  const R2 = params.R2 * 1e3;
  const RC = params.RC * 1e3;
  const RE = params.RE * 1e3;
  const RL = (options.RL !== false ? params.RL * 1e3 : Infinity);
  const beta = params.beta;
  const CE_val = params.CE * 1e-6;  // µF → F
  const C1_val = params.C1 * 1e-6;
  const C2_val = params.C2 * 1e-6;
  const ceEnabled = options.CE !== false;
  const c1Enabled = options.C1 !== false;
  const c2Enabled = options.C2 !== false;
  const rlEnabled = options.RL !== false;
  const VBE = 0.7;
  const VT = 0.026; // thermal voltage

  // === DC BIAS ===
  const Vth = VCC * R2 / (R1 + R2);
  const Rth = (R1 * R2) / (R1 + R2);
  const Ib = (Vth - VBE) / (Rth + (beta + 1) * RE);
  const Ic = beta * Ib;
  const Ie = Ic + Ib;
  const Vce = VCC - Ic * RC - Ie * RE;
  const Vc = VCC - Ic * RC;
  const Ve = Ie * RE;

  // === SMALL SIGNAL ===
  const gm = Ic / VT;
  const r_pi = beta / gm;
  const re = VT / Ie;

  // Effective collector resistance
  const RC_eff = rlEnabled ? (RC * RL) / (RC + RL) : RC;

  // Midband gain depends on bypass cap
  let Av_midband: number;
  if (ceEnabled) {
    // CE bypassed: Av = -gm * RC_eff (or -RC_eff / re)
    Av_midband = -gm * RC_eff;
  } else {
    // No bypass: Av = -RC_eff / (re + RE)
    Av_midband = -RC_eff / (re + RE);
  }

  const Zin = Rth * (beta * (ceEnabled ? re : (re + RE))) / (Rth + beta * (ceEnabled ? re : (re + RE)));
  const Zout = RC;

  // === DERIVATION STEPS ===
  const derivation: DerivationStep[] = [
    {
      label: 'Thévenin Voltage',
      latex: 'V_{th} = V_{CC} \\cdot \\frac{R_2}{R_1 + R_2}',
      substituted: `V_{th} = ${VCC} \\cdot \\frac{${params.R2}k}{${params.R1}k + ${params.R2}k}`,
      result: `V_{th} = ${fmt(Vth)} \\text{ V}`,
    },
    {
      label: 'Thévenin Resistance',
      latex: 'R_{th} = \\frac{R_1 \\cdot R_2}{R_1 + R_2}',
      substituted: `R_{th} = \\frac{${params.R1}k \\cdot ${params.R2}k}{${params.R1}k + ${params.R2}k}`,
      result: `R_{th} = ${fmt(Rth)} \\text{ Ω} = ${fmt(Rth / 1e3)} \\text{ kΩ}`,
    },
    {
      label: 'Base Current',
      latex: 'I_B = \\frac{V_{th} - V_{BE}}{R_{th} + (\\beta + 1) R_E}',
      substituted: `I_B = \\frac{${fmt(Vth)} - ${VBE}}{${fmt(Rth)} + (${beta} + 1) \\cdot ${fmt(RE)}}`,
      result: `I_B = ${fmtE(Ib)} \\text{ A} = ${fmt(Ib * 1e6)} \\text{ µA}`,
    },
    {
      label: 'Collector Current',
      latex: 'I_C = \\beta \\cdot I_B',
      substituted: `I_C = ${beta} \\cdot ${fmtE(Ib)}`,
      result: `I_C = ${fmtE(Ic)} \\text{ A} = ${fmt(Ic * 1e3)} \\text{ mA}`,
    },
    {
      label: 'Collector-Emitter Voltage',
      latex: 'V_{CE} = V_{CC} - I_C R_C - I_E R_E',
      substituted: `V_{CE} = ${VCC} - ${fmtE(Ic)} \\cdot ${fmt(RC)} - ${fmtE(Ie)} \\cdot ${fmt(RE)}`,
      result: `V_{CE} = ${fmt(Vce)} \\text{ V}`,
    },
    {
      label: 'Transconductance',
      latex: 'g_m = \\frac{I_C}{V_T}',
      substituted: `g_m = \\frac{${fmtE(Ic)}}{${VT}}`,
      result: `g_m = ${fmt(gm * 1e3)} \\text{ mS}`,
    },
    {
      label: 'Input Resistance (π-model)',
      latex: 'r_\\pi = \\frac{\\beta}{g_m}',
      substituted: `r_\\pi = \\frac{${beta}}{${fmt(gm)}}`,
      result: `r_\\pi = ${fmt(r_pi)} \\text{ Ω} = ${fmt(r_pi / 1e3)} \\text{ kΩ}`,
    },
    {
      label: 'Midband Voltage Gain',
      latex: ceEnabled
        ? 'A_v = -g_m \\cdot (R_C \\| R_L)'
        : 'A_v = -\\frac{R_C \\| R_L}{r_e + R_E}',
      substituted: ceEnabled
        ? `A_v = -${fmt(gm)} \\cdot ${fmt(RC_eff)}`
        : `A_v = -\\frac{${fmt(RC_eff)}}{${fmt(re)} + ${fmt(RE)}}`,
      result: `A_v = ${fmt(Av_midband)} \\quad (${fmt(20 * Math.log10(Math.abs(Av_midband)))} \\text{ dB})`,
    },
  ];

  // === FREQUENCY RESPONSE ===
  const freqPoints = 200;
  const fMin = 1;
  const fMax = 1e7;
  const frequency_response: FrequencyPoint[] = [];

  for (let i = 0; i < freqPoints; i++) {
    const f = fMin * Math.pow(fMax / fMin, i / (freqPoints - 1));
    const w = 2 * Math.PI * f;

    // Low-frequency poles from coupling/bypass caps
    let H_low = { re: 1, im: 0 };

    if (c1Enabled) {
      // Input coupling: high-pass with pole at 1/(2π·C1·(Rs+Zin)), assume Rs=1kΩ
      const Rs = 1e3;
      const fp1 = 1 / (2 * Math.PI * C1_val * (Rs + Zin));
      const s_over_p = w / (2 * Math.PI * fp1);
      const mag = s_over_p / Math.sqrt(1 + s_over_p * s_over_p);
      const phase = Math.atan2(1, s_over_p);
      H_low = { re: mag * Math.cos(-phase), im: mag * Math.sin(-phase) };
    }

    if (ceEnabled) {
      // Bypass cap: high-pass pole at 1/(2π·CE·RE)
      const fp_ce = 1 / (2 * Math.PI * CE_val * RE);
      const s_over_p = w / (2 * Math.PI * fp_ce);
      const mag = s_over_p / Math.sqrt(1 + s_over_p * s_over_p);
      H_low = { re: H_low.re * mag, im: H_low.im * mag };
    }

    if (c2Enabled && rlEnabled) {
      const fp2 = 1 / (2 * Math.PI * C2_val * (RC + RL));
      const s_over_p = w / (2 * Math.PI * fp2);
      const mag = s_over_p / Math.sqrt(1 + s_over_p * s_over_p);
      H_low = { re: H_low.re * mag, im: H_low.im * mag };
    }

    const totalMag = Math.abs(Av_midband) * Math.sqrt(H_low.re * H_low.re + H_low.im * H_low.im);
    const totalPhase = (Av_midband < 0 ? -180 : 0) + Math.atan2(H_low.im, H_low.re) * 180 / Math.PI;

    frequency_response.push({
      frequency: f,
      magnitude_db: 20 * Math.log10(Math.max(totalMag, 1e-10)),
      phase_deg: totalPhase,
    });
  }

  // === Ic-Vce CURVES ===
  const ic_vce_curves: IcVcePoint[][] = [];
  const ibValues = [10e-6, 20e-6, 40e-6, 60e-6, 80e-6];
  for (const ib of ibValues) {
    const curve: IcVcePoint[] = [];
    for (let vce = 0; vce <= VCC; vce += VCC / 50) {
      const ic_sat = vce < 0.3 ? beta * ib * (vce / 0.3) : beta * ib;
      curve.push({ Vce: vce, Ic: ic_sat * 1e3, Ib: ib * 1e6 }); // mA, µA
    }
    ic_vce_curves.push(curve);
  }

  // === TRANSIENT ===
  const transient: TransientPoint[] = [];
  const fSig = 1000; // 1kHz signal
  const Vin_amp = 0.01; // 10mV
  const periods = 3;
  const samplesPerPeriod = 100;
  for (let i = 0; i < periods * samplesPerPeriod; i++) {
    const t = i / (fSig * samplesPerPeriod);
    const v_in = Vin_amp * Math.sin(2 * Math.PI * fSig * t);
    const v_out = Av_midband * v_in;
    transient.push({ time: t * 1e3, v_in: v_in * 1e3, v_out: v_out * 1e3 }); // ms, mV
  }

  return {
    dc_bias: { Vth: fmt(Vth), Rth: fmt(Rth), Ib: fmt(Ib * 1e6), Ic: fmt(Ic * 1e3), Ie: fmt(Ie * 1e3), Vce: fmt(Vce), Vc: fmt(Vc), Ve: fmt(Ve) },
    small_signal: { gm: fmt(gm * 1e3), r_pi: fmt(r_pi), Av_midband: fmt(Av_midband), Zin: fmt(Zin), Zout: fmt(Zout) },
    frequency_response,
    ic_vce_curves,
    transient,
    derivation,
    operating_point: { Vce: fmt(Vce), Ic: fmt(Ic * 1e3) },
  };
};
