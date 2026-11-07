import { describe, it, expect } from "vitest";
import { bjtCeSolver } from "../circuits/bjtCeAmplifier";

describe("Circuit Solvers and Results Formatting", () => {
  it("computes accurate DC bias and small-signal values for BJT CE Amplifier", () => {
    const params = {
      VCC: 12,
      R1: 47,
      R2: 10,
      RC: 2.2,
      RE: 1,
      RL: 10,
      beta: 100,
      CE: 100,
      C1: 10,
      C2: 10,
    };
    const options = { CE: true, RL: true, C1: true, C2: true };

    const output = bjtCeSolver(params, options);

    // Verify sensible operating point values
    expect(output.dc_bias.Vth).toBeCloseTo(2.105, 2);
    expect(output.dc_bias.Rth).toBeCloseTo(8246, 0);

    // Verify current values are stored in µA and mA without exponential explosion
    expect(output.dc_bias.Ib).toBeGreaterThan(5);
    expect(output.dc_bias.Ib).toBeLessThan(30); // ~12.86 µA

    expect(output.dc_bias.Ic).toBeGreaterThan(0.5);
    expect(output.dc_bias.Ic).toBeLessThan(5); // ~1.286 mA

    expect(output.dc_bias.Vce).toBeGreaterThan(5);
    expect(output.dc_bias.Vce).toBeLessThan(10); // ~7.87 V

    // Verify small-signal gain
    expect(output.small_signal.Av_midband).toBeLessThan(-50);
  });
});
