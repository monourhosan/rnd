/** Survey arithmetic behind the interactive sampling map. All results assume simple random sampling. */
export type Allocation = "proportional" | "equal";

const Z95 = 1.96;

/** Splits a sample across strata. Rounding uses largest remainders, so the parts always add up to the total. */
export function allocate(total: number, populations: number[], method: Allocation): number[] {
  const sum = populations.reduce((a, b) => a + b, 0);
  const exact = populations.map(p => method === "equal" ? total / populations.length : total * p / sum);
  const parts = exact.map(Math.floor);
  const leftover = total - parts.reduce((a, b) => a + b, 0);
  const byRemainder = exact.map((value, i) => ({ i, rest: value - parts[i] })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let n = 0; n < leftover; n++) parts[byRemainder[n].i]++;
  return parts;
}

/** Margin of error, in percentage points, for a 50% result at 95% confidence. */
export function marginOfError(interviews: number): number {
  return interviews > 0 ? 100 * Z95 * Math.sqrt(0.25 / interviews) : Infinity;
}

/** Margin for the national estimate once each stratum is weighted back to its share of the population. */
export function nationalMargin(sample: number[], populations: number[]): number {
  const sum = populations.reduce((a, b) => a + b, 0);
  const variance = sample.reduce((total, n, i) => total + (populations[i] / sum) ** 2 * 0.25 / n, 0);
  return 100 * Z95 * Math.sqrt(variance);
}
