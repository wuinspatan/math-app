"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import LineChart from "@/components/ui/LineChart";
import { formatSI, parseSI, isNum, trim } from "@/lib/format";
import { InlineMath } from "react-katex";

/** Series RLC figures of merit. */
export function rlc(R: number, L: number, C: number) {
  const w0 = 1 / Math.sqrt(L * C);
  const f0 = w0 / (2 * Math.PI);
  const Q = (1 / R) * Math.sqrt(L / C);
  const zeta = (R / 2) * Math.sqrt(C / L);
  return { w0, f0, Q, zeta, bw: f0 / Q };
}

/** |Z| of a series RLC at frequency f. */
export function seriesZ(R: number, L: number, C: number, f: number) {
  const w = 2 * Math.PI * f;
  return Math.sqrt(R * R + (w * L - 1 / (w * C)) ** 2);
}

export default function RLCResonance() {
  const [R, setR] = useState("10");
  const [L, setL] = useState("10m");
  const [C, setC] = useState("100n");
  const r = parseSI(R), l = parseSI(L), c = parseSI(C);
  const ok = [r, l, c].every(isNum) && r > 0 && l > 0 && c > 0;
  const m = ok ? rlc(r, l, c) : null;

  const pts: [number, number][] = m
    ? Array.from({ length: 241 }, (_, i) => {
        const f = m.f0 * 10 ** (-1.5 + (3 * i) / 240);
        return [f, (1 / seriesZ(r, l, c, f)) * r];
      })
    : [];

  const damping = m && (m.zeta < 1 ? "Underdamped (rings)" : m.zeta === 1 ? "Critically damped" : "Overdamped");

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="RLC Resonance">
        Series RLC circuit: resonant frequency <InlineMath math="f_0 = \frac{1}{2\pi\sqrt{LC}}" />, quality factor{" "}
        <InlineMath math="Q = \frac{1}{R}\sqrt{L/C}" />, bandwidth <InlineMath math="f_0/Q" />.
      </ToolHeader>
      <Card>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Resistance R" unit="Ω" value={R} onChange={setR} />
          <Field label="Inductance L" unit="H" value={L} onChange={setL} />
          <Field label="Capacitance C" unit="F" value={C} onChange={setC} />
        </div>
      </Card>
      {m && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Resonant freq f₀" value={formatSI(m.f0, "Hz")} highlight />
            <Stat label="ω₀" value={`${trim(m.w0)} rad/s`} />
            <Stat label="Quality factor Q" value={trim(m.Q)} />
            <Stat label="Bandwidth" value={formatSI(m.bw, "Hz")} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Stat label="Damping ratio ζ" value={trim(m.zeta)} sub={damping ?? undefined} />
            <Stat label="Impedance at f₀" value={formatSI(r, "Ω")} sub="purely resistive at resonance" />
          </div>
          <Card>
            <div className="text-xs font-display text-dim uppercase tracking-widest mb-2">
              Current response (normalised, I/I_max)
            </div>
            <LineChart
              series={[{ points: pts, color: "#34d399" }]}
              logX
              xLabel="frequency (log scale)"
              yLabel="I / I_max"
              formatX={v => formatSI(v, "Hz", 2)}
              markers={[{ x: m.f0, label: "f₀" }]}
            />
          </Card>
        </>
      )}
    </div>
  );
}
