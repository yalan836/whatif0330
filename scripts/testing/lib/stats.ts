function sorted(values: number[]) {
  return [...values].sort((a, b) => a - b);
}

export function mean(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

export function meanBinary(values: number[]) {
  const filtered = values.filter((value) => Number.isFinite(value));
  return mean(filtered);
}

export function percentile(values: number[], p: number) {
  if (!values.length) return 0;
  const arr = sorted(values);
  const idx = (arr.length - 1) * p;
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return arr[lower];
  return arr[lower] + (arr[upper] - arr[lower]) * (idx - lower);
}

export function median(values: number[]) {
  return percentile(values, 0.5);
}

export function iqr(values: number[]) {
  return percentile(values, 0.75) - percentile(values, 0.25);
}

function variance(values: number[]) {
  if (values.length < 2) return 0;
  const m = mean(values);
  return values.reduce((acc, value) => acc + (value - m) ** 2, 0) / (values.length - 1);
}

function erf(x: number) {
  const sign = x < 0 ? -1 : 1;
  const abs = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * abs);
  const y = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-abs * abs);
  return sign * y;
}

function normalCdf(x: number) {
  return 0.5 * (1 + erf(x / Math.SQRT2));
}

export function wilsonScoreInterval(successes: number, total: number, z = 1.96) {
  if (total <= 0) return { low: 0, high: 0, proportion: 0 };
  const p = successes / total;
  const denominator = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denominator;
  const margin =
    (z *
      Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) /
    denominator;
  return {
    low: Math.max(0, center - margin),
    high: Math.min(1, center + margin),
    proportion: p,
  };
}

export function binaryRateSummary(successes: number, total: number, z = 1.96) {
  const interval = wilsonScoreInterval(successes, total, z);
  return {
    successes,
    total,
    proportion: interval.proportion,
    low: interval.low,
    high: interval.high,
  };
}

export function proportionDiffCI(
  successA: number,
  totalA: number,
  successB: number,
  totalB: number,
  z = 1.96
) {
  if (totalA <= 0 || totalB <= 0) {
    return { diff: 0, ci95: [0, 0] as [number, number] };
  }
  const pA = successA / totalA;
  const pB = successB / totalB;
  const diff = pA - pB;
  const se = Math.sqrt((pA * (1 - pA)) / totalA + (pB * (1 - pB)) / totalB);
  return {
    diff,
    ci95: [diff - z * se, diff + z * se] as [number, number],
  };
}

const logFactorialCache = [0];

function logFactorial(n: number) {
  if (n < 0) return Number.NaN;
  for (let i = logFactorialCache.length; i <= n; i++) {
    logFactorialCache[i] = logFactorialCache[i - 1] + Math.log(i);
  }
  return logFactorialCache[n];
}

function logCombination(n: number, k: number) {
  if (k < 0 || k > n) return Number.NEGATIVE_INFINITY;
  return logFactorial(n) - logFactorial(k) - logFactorial(n - k);
}

function hypergeometricProbability(x: number, row1: number, row2: number, col1: number, total: number) {
  const logP = logCombination(row1, x) + logCombination(row2, col1 - x) - logCombination(total, col1);
  return Math.exp(logP);
}

export function fisherExactTest(a: number, b: number, c: number, d: number) {
  const row1 = a + b;
  const row2 = c + d;
  const col1 = a + c;
  const total = row1 + row2;
  const minX = Math.max(0, col1 - row2);
  const maxX = Math.min(row1, col1);
  const observed = hypergeometricProbability(a, row1, row2, col1, total);
  let pValue = 0;
  for (let x = minX; x <= maxX; x++) {
    const probability = hypergeometricProbability(x, row1, row2, col1, total);
    if (probability <= observed + 1e-12) {
      pValue += probability;
    }
  }
  return Math.min(1, pValue);
}

function chiSquarePValue1df(chiSquare: number) {
  if (!Number.isFinite(chiSquare) || chiSquare < 0) return null;
  return 2 * (1 - normalCdf(Math.sqrt(chiSquare)));
}

function chiSquare2x2(a: number, b: number, c: number, d: number) {
  const total = a + b + c + d;
  if (total === 0) return null;
  const row1 = a + b;
  const row2 = c + d;
  const col1 = a + c;
  const col2 = b + d;
  const expected = [
    (row1 * col1) / total,
    (row1 * col2) / total,
    (row2 * col1) / total,
    (row2 * col2) / total,
  ];
  if (expected.some((value) => value <= 0)) return null;
  const observed = [a, b, c, d];
  const chiSquare = observed.reduce((acc, value, index) => acc + ((value - expected[index]) ** 2) / expected[index], 0);
  return chiSquarePValue1df(chiSquare);
}

export function fisherExactApproxOrChiSquare(a: number, b: number, c: number, d: number) {
  const total = a + b + c + d;
  const values = [a, b, c, d];
  const useFisher = total <= 200 || values.some((value) => value < 5);
  if (useFisher) {
    return {
      method: "fisher_exact",
      pValue: fisherExactTest(a, b, c, d),
    };
  }
  return {
    method: "chi_square",
    pValue: chiSquare2x2(a, b, c, d),
  };
}

export function effectSizeCohenD(a: number[], b: number[]) {
  if (!a.length || !b.length) return 0;
  const va = variance(a);
  const vb = variance(b);
  const pooled = Math.sqrt(((a.length - 1) * va + (b.length - 1) * vb) / Math.max(1, a.length + b.length - 2));
  if (pooled < 1e-9) return 0;
  return (mean(a) - mean(b)) / pooled;
}

export function welchTTestApprox(a: number[], b: number[]) {
  if (a.length < 2 || b.length < 2) {
    return {
      pValue: null as number | null,
      ci95: null as [number, number] | null,
      meanDiff: mean(a) - mean(b),
      tValue: null as number | null,
      df: null as number | null,
    };
  }
  const ma = mean(a);
  const mb = mean(b);
  const va = variance(a);
  const vb = variance(b);
  const se = Math.sqrt(va / a.length + vb / b.length);
  if (se < 1e-9) {
    return {
      pValue: null as number | null,
      ci95: [0, 0] as [number, number],
      meanDiff: ma - mb,
      tValue: 0,
      df: null as number | null,
    };
  }
  const t = (ma - mb) / se;
  const aTerm = va / a.length;
  const bTerm = vb / b.length;
  const numerator = (aTerm + bTerm) ** 2;
  const denominator =
    (aTerm ** 2) / Math.max(1, a.length - 1) +
    (bTerm ** 2) / Math.max(1, b.length - 1);
  const df = denominator < 1e-12 ? null : numerator / denominator;
  const pValue = 2 * (1 - normalCdf(Math.abs(t)));
  const ci95: [number, number] = [ma - mb - 1.96 * se, ma - mb + 1.96 * se];
  return { pValue, ci95, meanDiff: ma - mb, tValue: t, df };
}
