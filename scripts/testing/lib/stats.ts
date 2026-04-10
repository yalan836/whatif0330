function sorted(values: number[]) {
  return [...values].sort((a, b) => a - b);
}

export function mean(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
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
