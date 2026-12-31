/**
 * Generates a scale of numbers.
 *
 * This function creates an array of `count` numbers that are evenly spaced with "nice"
 * human-readable intervals (e.g., multiples of 1, 2, 5, 10). The scale will extend
 * to encompass the given `min` and `max` values.
 *
 * @param min The minimum value of the range.
 * @param max The maximum value of the range.
 * @param count The desired number of points in the scale.
 * @returns An array of numbers representing the scale.
 */
export function scale(min: number, max: number, count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [min];
  if (min >= max) return Array(count).fill(min);

  const range = max - min;
  // The minimum step required to cover the range in `count - 1` intervals
  const rawStep = range / (count - 1);

  if (rawStep === 0) return Array(count).fill(min);

  // 1. Calculate a "nice" step value (tick) that is >= rawStep
  const exponent = Math.floor(Math.log10(rawStep));
  const magnitude = Math.pow(10, exponent);
  const residual = rawStep / magnitude;

  // Choose multiplier candidates. For integer input ranges with a magnitude >= 1,
  // avoid fractional multipliers like 2.5 so ticks remain integer. For fractional
  // magnitudes or non-integer endpoints, include 2.5 to allow quarter/half steps.
  const useFractionalMultiplier =
    !(Number.isInteger(min) && Number.isInteger(max) && magnitude >= 1);
  // Include 20: flooring the start can use up one interval, so we may
  // need twice the raw step even when the first candidate is 10.
  const niceMultipliers = useFractionalMultiplier
    ? [1, 2, 2.5, 5, 10, 20]
    : [1, 2, 5, 10, 20];

  for (const multiplier of niceMultipliers) {
    if (multiplier < residual) continue;
    const tick = multiplier * magnitude;
    const precision = Math.max(0, -exponent + (multiplier === 2.5 ? 1 : 0));
    const round = (n: number) =>
      precision > 100 ? n : Number(n.toFixed(precision));

    // Two consecutive multiples of a tick cannot straddle zero. With
    // only two labels, align the start to the finer magnitude instead.
    const unit = count === 2 ? magnitude : tick;
    const start = round(Math.floor(min / unit) * unit);
    if (start > min || round(start + (count - 1) * tick) < max) continue;

    return Array.from({ length: count }, (_, i) => round(start + i * tick));
  }

  // Interpolate directly if a rounded scale cannot cover both endpoints.
  return Array.from(
    { length: count },
    (_, i) => i === count - 1 ? max : min + i * rawStep,
  );
}
