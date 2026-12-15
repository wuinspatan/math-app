"use client";

import { useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import Button from "@/components/ui/Button";
import { parseSI, isNum, trim } from "@/lib/format";
import { BlockMath, InlineMath } from "react-katex";

type K = "s" | "u" | "v" | "a" | "t";
type Sol = Record<K, number> & { eq: string };

/**
 * Solve constant-acceleration motion from any three of s, u, v, a, t.
 * Returns every valid solution (a quadratic in t can give two).
 */
export function solveSuvat(k: Partial<Record<K, number>>): Sol[] {
  const has = (x: K) => isNum(k[x] as number);
  const { s, u, v, a, t } = k as Record<K, number>;
  const out: Sol[] = [];
  const push = (o: Record<K, number>, eq: string) => {
    if (Object.values(o).every(isNum)) out.push({ ...o, eq });
  };

  if (has("u") && has("a") && has("t")) push({ u, a, t, v: u + a * t, s: u * t + 0.5 * a * t * t }, "v = u + at,\\quad s = ut + \\tfrac12 at^2");
  else if (has("u") && has("v") && has("t")) push({ u, v, t, a: (v - u) / t, s: ((u + v) / 2) * t }, "s = \\tfrac{u+v}{2}t,\\quad a = \\tfrac{v-u}{t}");
  else if (has("v") && has("a") && has("t")) push({ v, a, t, u: v - a * t, s: v * t - 0.5 * a * t * t }, "u = v - at,\\quad s = vt - \\tfrac12 at^2");
  else if (has("s") && has("u") && has("t")) push({ s, u, t, a: (2 * (s - u * t)) / (t * t), v: (2 * s) / t - u }, "a = \\tfrac{2(s - ut)}{t^2},\\quad v = \\tfrac{2s}{t} - u");
  else if (has("s") && has("v") && has("t")) push({ s, v, t, u: (2 * s) / t - v, a: (2 * (v * t - s)) / (t * t) }, "u = \\tfrac{2s}{t} - v,\\quad a = \\tfrac{2(vt - s)}{t^2}");
  else if (has("u") && has("v") && has("a")) {
    if (a === 0) return [];
    push({ u, v, a, t: (v - u) / a, s: (v * v - u * u) / (2 * a) }, "v^2 = u^2 + 2as,\\quad t = \\tfrac{v-u}{a}");
  } else if (has("u") && has("v") && has("s")) {
    if (u + v !== 0) push({ u, v, s, t: (2 * s) / (u + v), a: (v * v - u * u) / (2 * s) }, "a = \\tfrac{v^2-u^2}{2s},\\quad t = \\tfrac{2s}{u+v}");
  } else if (has("s") && has("u") && has("a")) {
    const d = u * u + 2 * a * s;
    if (d >= 0) for (const sign of [1, -1]) {
      const vv = sign * Math.sqrt(d);
      const tt = a !== 0 ? (vv - u) / a : s / u;
      if (tt >= 0) push({ s, u, a, v: vv, t: tt }, "v^2 = u^2 + 2as,\\quad t = \\tfrac{v-u}{a}");
      if (d === 0) break;
    }
  } else if (has("s") && has("v") && has("a")) {
    const d = v * v - 2 * a * s;
    if (d >= 0) for (const sign of [1, -1]) {
      const uu = sign * Math.sqrt(d);
      const tt = a !== 0 ? (v - uu) / a : s / v;
      if (tt >= 0) push({ s, v, a, u: uu, t: tt }, "u^2 = v^2 - 2as,\\quad t = \\tfrac{v-u}{a}");
      if (d === 0) break;
    }
  }
  // Remove duplicates
  return out.filter((o, i) => out.findIndex(p => Math.abs(p.t - o.t) < 1e-12 && Math.abs(p.v - o.v) < 1e-12) === i);
}

const FIELDS: { key: K; label: string; unit: string; ph: string }[] = [
  { key: "s", label: "Displacement s", unit: "m", ph: "100" },
  { key: "u", label: "Initial velocity u", unit: "m/s", ph: "0" },
  { key: "v", label: "Final velocity v", unit: "m/s", ph: "20" },
  { key: "a", label: "Acceleration a", unit: "m/s²", ph: "9.81" },
  { key: "t", label: "Time t", unit: "s", ph: "5" },
];

export default function Kinematics() {
  const [vals, setVals] = useState<Record<K, string>>({ s: "", u: "0", v: "", a: "9.81", t: "3" });
  const filled = FIELDS.filter(f => isNum(parseSI(vals[f.key])));
  const sols = useMemo(
    () => (filled.length === 3 ? solveSuvat(Object.fromEntries(filled.map(f => [f.key, parseSI(vals[f.key])]))) : []),
    [vals] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Kinematics (SUVAT)">
        Motion with constant acceleration. Enter any <b>three</b> of the five quantities. Use negative numbers for the
        opposite direction (e.g. <InlineMath math="a = -9.81" /> for a ball thrown upward).
      </ToolHeader>
      <Card>
        <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {FIELDS.map(f => (
            <Field key={f.key} label={f.label} unit={f.unit} placeholder={f.ph} value={vals[f.key]}
              onChange={x => setVals(s => ({ ...s, [f.key]: x }))} />
          ))}
        </div>
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted">
            {filled.length !== 3 ? `${filled.length} of 3 values entered.` : sols.length === 0 ? "No physical solution for these values." : ""}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setVals({ s: "", u: "", v: "", a: "", t: "" })}>Clear</Button>
        </div>
      </Card>
      {sols.map((sol, i) => (
        <Card key={i} className="space-y-4 animate-fade-in">
          {sols.length > 1 && <div className="text-xs font-display text-accent uppercase tracking-widest">Solution {i + 1}</div>}
          <BlockMath math={sol.eq} />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {FIELDS.map(f => (
              <Stat key={f.key} label={f.label} value={`${trim(sol[f.key])} ${f.unit}`} highlight={!filled.some(x => x.key === f.key)} />
            ))}
          </div>
        </Card>
      ))}
      <Card className="bg-transparent border-dashed">
        <div className="text-xs font-display text-dim uppercase tracking-widest mb-2">The five equations</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 text-sm">
          {["v = u + at", "s = ut + \\tfrac12 at^2", "s = vt - \\tfrac12 at^2", "v^2 = u^2 + 2as", "s = \\tfrac{u+v}{2}\\,t"].map(e => (
            <BlockMath key={e} math={e} />
          ))}
        </div>
      </Card>
    </div>
  );
}
