/** Number formatting helpers shared by the client-side calculators. */

const PREFIXES: [number, string][] = [
  [1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""],
  [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"],
];

/** Format a value with an SI prefix, e.g. formatSI(0.0047, "F") → "4.7 mF". */
export function formatSI(value: number, unit = "", digits = 4): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return `0 ${unit}`.trim();
  const abs = Math.abs(value);
  for (const [scale, p] of PREFIXES) {
    if (abs >= scale * 0.9999999) {
      return `${trim(value / scale, digits)} ${p}${unit}`.trim();
    }
  }
  return `${value.toExponential(digits - 1)} ${unit}`.trim();
}

/** Plain number with up to `digits` significant digits, no trailing zeros. */
export function trim(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e9 || abs < 1e-4)) return value.toExponential(digits - 1);
  return String(Number(value.toPrecision(digits)));
}

/**
 * Parse user input that may carry an SI prefix: "4.7k" → 4700, "10u" → 1e-5,
 * "2.2 M" → 2.2e6. Returns NaN for empty or invalid input.
 */
export function parseSI(text: string): number {
  const s = text.trim().replace(/,/g, "").replace(/Ω|ohms?|[VAWFHs]$/gi, "").trim();
  if (!s) return NaN;
  const m = s.match(/^([-+]?\d*\.?\d+(?:e[-+]?\d+)?)\s*([TGMkKmuµnp]?)$/);
  if (!m) return NaN;
  const mult: Record<string, number> = {
    T: 1e12, G: 1e9, M: 1e6, k: 1e3, K: 1e3, "": 1,
    m: 1e-3, u: 1e-6, "µ": 1e-6, n: 1e-9, p: 1e-12,
  };
  return parseFloat(m[1]) * mult[m[2]];
}

export const isNum = (n: number) => Number.isFinite(n);
