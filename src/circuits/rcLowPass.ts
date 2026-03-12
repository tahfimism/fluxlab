/**
 * RC Low-Pass Filter
 * Frequency response, cutoff frequency, Bode plot.
 */
import { CircuitTemplate, SolverFn, SolverOutput, DerivationStep, FrequencyPoint, TransientPoint } from '@/types/circuit';

export const rcLowPassTemplate: CircuitTemplate = {
  circuit_id: 'rc_low_pass',
  name: 'RC Low-Pass Filter',
  category: 'filter',
  description: 'First-order passive RC low-pass filter with Bode plot analysis',
  components: [
    { id: 'R', type: 'resistor', label: 'R', unit: 'kΩ', value: 1, min: 0.01, max: 100, step: 0.1 },
    { id: 'C', type: 'capacitor', label: 'C', unit: 'nF', value: 100, min: 1, max: 10000, step: 1 },
    { id: 'Vin', type: 'voltage_source', label: 'V_in', unit: 'V', value: 1, min: 0.1, max: 10, step: 0.1 },
  ],
  analysis: { dc_bias: false, small_signal: false, frequency_response: true },
  configExplanation: [
    { title: 'Circuit Overview', content: 'A first-order passive RC low-pass filter passes low-frequency signals while attenuating frequencies above the cutoff. The cutoff frequency f_c = 1/(2πRC) defines the -3dB point.' },
    { title: 'Frequency Response', content: 'Below f_c, signals pass with minimal attenuation. Above f_c, the output rolls off at -20 dB/decade. The phase shifts from 0° to -90° as frequency increases.' },
    { title: 'Component Selection', content: 'Increasing R or C lowers the cutoff frequency. Choose values based on your desired passband — typical audio filters use R in kΩ range and C in nF to µF range.' },
  ],
  insights: [
    { paramId: 'R', direction: 'increase', messages: ["Increases the resistance of R.","According to Ohm's law, this will decrease the current through this branch if voltage is constant.","Increases the voltage drop across it for a given current, potentially altering the bias point."] },
    { paramId: 'R', direction: 'decrease', messages: ["Decreases the resistance of R.","According to Ohm's law, this will increase the current through this branch if voltage is constant.","Decreases the voltage drop across it for a given current."] },
    { paramId: 'C', direction: 'increase', messages: ["Increases the capacitance of C.","Lowers the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency downward, improving the low-frequency response of the circuit."] },
    { paramId: 'C', direction: 'decrease', messages: ["Decreases the capacitance of C.","Increases the capacitive reactance (Xc) at a given frequency.","Shifts the lower cutoff frequency upward, reducing the low-frequency response."] },
    { paramId: 'Vin', direction: 'increase', messages: ["Increases the amplitude of the input AC signal.","Results in a larger output voltage swing.","If increased beyond the linear region (headroom), the output waveform will experience clipping distortion."] },
    { paramId: 'Vin', direction: 'decrease', messages: ["Decreases the amplitude of the input AC signal.","Results in a smaller output voltage swing.","Maintains the transistor firmly within its linear active region."] }
  ]
};

const fmt = (v: number, d = 4) => Number(v.toPrecision(d));

export const rcLowPassSolver: SolverFn = (params, _options) => {
  const R = params.R * 1e3; // kΩ → Ω
  const C = params.C * 1e-9; // nF → F
  const Vin = params.Vin;

  const fc = 1 / (2 * Math.PI * R * C);
  const wc = 2 * Math.PI * fc;

  const derivation: DerivationStep[] = [
    {
      label: 'Transfer Function',
      latex: 'H(j\\omega) = \\frac{1}{1 + j\\omega RC}',
    },
    {
      label: 'Cutoff Frequency',
      latex: 'f_c = \\frac{1}{2\\pi RC}',
      substituted: `f_c = \\frac{1}{2\\pi \\cdot ${fmt(R)} \\cdot ${C.toExponential(3)}}`,
      result: `f_c = ${fmt(fc)} \\text{ Hz} = ${fmt(fc/1e3)} \\text{ kHz}`,
    },
    {
      label: 'Magnitude Response',
      latex: '|H(j\\omega)| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}',
    },
    {
      label: 'Phase Response',
      latex: '\\angle H(j\\omega) = -\\arctan\\left(\\frac{f}{f_c}\\right)',
    },
    {
      label: 'At DC (f = 0)',
      latex: '|H(0)| = 1 \\quad (0 \\text{ dB})',
      result: `V_{out} = V_{in} = ${Vin} \\text{ V}`,
    },
    {
      label: 'At Cutoff (f = f_c)',
      latex: '|H(f_c)| = \\frac{1}{\\sqrt{2}} \\approx 0.707 \\quad (-3 \\text{ dB})',
      result: `V_{out} = ${fmt(Vin * 0.707)} \\text{ V}`,
    },
  ];

  // Frequency response
  const freqPoints = 200;
  const frequency_response: FrequencyPoint[] = [];
  for (let i = 0; i < freqPoints; i++) {
    const f = 1 * Math.pow(1e7, i / (freqPoints - 1));
    const ratio = f / fc;
    const mag = 1 / Math.sqrt(1 + ratio * ratio);
    const phase = -Math.atan(ratio) * 180 / Math.PI;
    frequency_response.push({
      frequency: f,
      magnitude_db: 20 * Math.log10(mag),
      phase_deg: phase,
    });
  }

  // Transient — step response
  const transient: TransientPoint[] = [];
  const tau = R * C;
  for (let i = 0; i < 300; i++) {
    const t = i * 5 * tau / 300;
    const v_out = Vin * (1 - Math.exp(-t / tau));
    transient.push({ time: t * 1e3, v_in: Vin * 1e3, v_out: v_out * 1e3 });
  }

  return {
    dc_bias: { fc: fmt(fc), tau: fmt(tau * 1e6) },
    small_signal: {},
    frequency_response,
    ic_vce_curves: [],
    transient,
    derivation,
  };
};
