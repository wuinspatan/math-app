"use client";

import { useId } from "react";

export type Series = { points: [number, number][]; color: string; label?: string; dashed?: boolean };

interface Props {
  series: Series[];
  xLabel?: string;
  yLabel?: string;
  height?: number;
  /** Force y range to include 0 (default true). */
  includeZero?: boolean;
  logX?: boolean;
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
  markers?: { x: number; label: string }[];
  equalAspect?: boolean;
}

const fmt = (v: number) => {
  const a = Math.abs(v);
  if (a === 0) return "0";
  if (a >= 1e4 || a < 1e-2) return v.toExponential(1);
  return String(Number(v.toPrecision(3)));
};

// Round SVG coordinates so server and client render identical markup.
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Minimal dependency-free SVG line chart. */
export default function LineChart({
  series, xLabel, yLabel, height = 260, includeZero = true, logX,
  formatX = fmt, formatY = fmt, markers = [], equalAspect,
}: Props) {
  const clipId = useId().replace(/:/g, "");
  const W = 640, H = height, L = 56, R = 16, T = 16, B = 40;
  const all = series.flatMap(s => s.points).filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (all.length < 2) return null;

  const tx = (v: number) => (logX ? Math.log10(v) : v);
  let x0 = Math.min(...all.map(p => tx(p[0]))), x1 = Math.max(...all.map(p => tx(p[0])));
  let y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1]));
  if (includeZero) { y0 = Math.min(0, y0); y1 = Math.max(0, y1); }
  if (y1 === y0) { y1 += 1; y0 -= 1; }
  if (x1 === x0) { x1 += 1; }
  const pad = (y1 - y0) * 0.06; y1 += pad; if (y0 !== 0) y0 -= pad;
  if (equalAspect) {
    const sx = (W - L - R) / (x1 - x0), sy = (H - T - B) / (y1 - y0);
    if (sy > sx) y1 = y0 + (H - T - B) / sx; else x1 = x0 + (W - L - R) / sy;
  }

  const px = (v: number) => r2(L + ((tx(v) - x0) / (x1 - x0)) * (W - L - R));
  const py = (v: number) => r2(T + (1 - (v - y0) / (y1 - y0)) * (H - T - B));

  const ticks = (a: number, b: number, n = 5) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const xt = ticks(x0, x1).map(v => (logX ? 10 ** v : v));
  const yt = ticks(y0, y1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={yLabel ? `${yLabel} vs ${xLabel}` : "chart"}>
      <defs>
        <clipPath id={clipId}><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>
      {yt.map((v, i) => (
        <g key={`y${i}`}>
          <line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke="#1e1e2e" />
          <text x={L - 6} y={py(v) + 4} textAnchor="end" fontSize="11" fill="#94a3b8" fontFamily="monospace">{formatY(v)}</text>
        </g>
      ))}
      {xt.map((v, i) => (
        <g key={`x${i}`}>
          <line y1={T} y2={H - B} x1={px(v)} x2={px(v)} stroke="#1e1e2e" />
          <text y={H - B + 16} x={px(v)} textAnchor="middle" fontSize="11" fill="#94a3b8" fontFamily="monospace">{formatX(v)}</text>
        </g>
      ))}
      {y0 < 0 && y1 > 0 && <line x1={L} x2={W - R} y1={py(0)} y2={py(0)} stroke="#3a3a5c" />}
      <g clipPath={`url(#${clipId})`}>
        {series.map((s, i) => (
          <polyline
            key={i}
            fill="none"
            stroke={s.color}
            strokeWidth={2.5}
            strokeDasharray={s.dashed ? "6 5" : undefined}
            strokeLinejoin="round"
            points={s.points.filter(p => Number.isFinite(p[1])).map(p => `${px(p[0])},${py(p[1])}`).join(" ")}
          />
        ))}
        {markers.map((m, i) => (
          <g key={`m${i}`}>
            <line x1={px(m.x)} x2={px(m.x)} y1={T} y2={H - B} stroke="#fbbf24" strokeDasharray="3 4" />
            <text x={px(m.x) + 4} y={T + 12} fontSize="11" fill="#fbbf24" fontFamily="monospace">{m.label}</text>
          </g>
        ))}
      </g>
      {xLabel && <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#94a3b8">{xLabel}</text>}
      {yLabel && (
        <text x={14} y={(T + H - B) / 2} textAnchor="middle" fontSize="12" fill="#94a3b8" transform={`rotate(-90 14 ${(T + H - B) / 2})`}>
          {yLabel}
        </text>
      )}
      {series.some(s => s.label) && (
        <g>
          <rect x={W - R - 160} y={T} width={156} height={series.filter(s => s.label).length * 18 + 8} rx={6} fill="#12121a" fillOpacity={0.9} stroke="#1e1e2e" />
          {series.filter(s => s.label).map((s, i) => (
            <g key={`l${i}`} transform={`translate(${W - R - 150}, ${T + 13 + i * 18})`}>
              <line x1={0} x2={18} y1={0} y2={0} stroke={s.color} strokeWidth={2.5} strokeDasharray={s.dashed ? "6 5" : undefined} />
              <text x={24} y={4} fontSize="11" fill="#e2e8f0">{s.label}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
