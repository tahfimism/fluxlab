/**
 * Standard E12 and E24 component values
 * Used to snap parameter sliders to real-world commercially available values.
 */

export const E12_VALUES = [
  1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2
];

export const E24_VALUES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1
];

/**
 * Snaps a given raw floating point value to the nearest E-series value within its decade.
 *
 * @param value The raw value to snap
 * @param series The E-series array to use (defaults to E24)
 * @returns The snapped value
 */
export function snapToESeries(value: number, series: number[] = E24_VALUES): number {
  if (value <= 0) return value; // Handle 0 or negative values cleanly

  // Find the base-10 magnitude (e.g., 4700 -> 1000, 0.047 -> 0.01)
  const exponent = Math.floor(Math.log10(value));
  const magnitude = Math.pow(10, exponent);

  // Normalize the value to be between 1.0 and 9.99
  const normalizedValue = value / magnitude;

  // Find the closest E-series value
  let closestVal = series[0];
  let minDiff = Math.abs(normalizedValue - closestVal);

  for (let i = 1; i < series.length; i++) {
    const diff = Math.abs(normalizedValue - series[i]);
    if (diff < minDiff) {
      minDiff = diff;
      closestVal = series[i];
    }
  }

  // Also check 10.0 (which is 1.0 of the next decade)
  if (Math.abs(normalizedValue - 10.0) < minDiff) {
    closestVal = 10.0;
  }

  // Return to the original magnitude order
  // Use Number() and toPrecision to avoid floating point math artifacts (e.g. 4.7 * 1000 = 4700.000000000001)
  return Number((closestVal * magnitude).toPrecision(4));
}
