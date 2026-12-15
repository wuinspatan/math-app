"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import { formatSI, parseSI, isNum } from "@/lib/format";
import { InlineMath } from "react-katex";

export const divider = (vin: number, r1: number, r2: number) => (vin * r2) / (r1 + r2);

export default function VoltageDivider() {
  const [vin, setVin] = useState("12");
  const [r1, setR1] = useState("10k");
  const [r2, setR2] = useState("4.7k");
  const [load, setLoad] = useState("");
  const [target, setTarget] = useState("3.3");

  const v = parseSI(vin), a = parseSI(r1), b = parseSI(r2), rl = parseSI(load), vt = parseSI(target);
  const ok = [v, a, b].every(isNum) && a >= 0 && b > 0;
  const b_eff = isNum(rl) && rl > 0 ? (b * rl) / (b + rl) : b;
  const vout = ok ? divider(v, a, b_eff) : NaN;
  const r2needed = isNum(vt) && ok && vt < v ? (vt * a) / (v - vt) : NaN;

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Voltage Divider">
        <InlineMath math="V_{out} = V_{in}\,\frac{R_2}{R_1 + R_2}" />. Add an optional load resistance to see
        how it pulls the output down.
      </ToolHeader>
      <div className="grid md:grid-cols-[1fr_200px] gap-6">
        <Card>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Input Vin" unit="V" value={vin} onChange={setVin} />
            <Field label="Load R_L (optional)" unit="Ω" value={load} onChange={setLoad} placeholder="none" />
            <Field label="R1 (top)" unit="Ω" value={r1} onChange={setR1} />
            <Field label="R2 (bottom)" unit="Ω" value={r2} onChange={setR2} />
          </div>
        </Card>
        <Card className="flex items-center justify-center p-4">
          <svg viewBox="0 0 120 220" className="h-56" aria-label="voltage divider schematic">
            <g stroke="#94a3b8" strokeWidth="2" fill="none">
              <line x1="40" y1="10" x2="40" y2="40" />
              <path d="M40 40 l10 5 l-20 10 l20 10 l-20 10 l20 10 l-10 5" stroke="#7c6af7" />
              <line x1="40" y1="90" x2="40" y2="130" />
              <line x1="40" y1="110" x2="95" y2="110" />
              <path d="M40 130 l10 5 l-20 10 l20 10 l-20 10 l20 10 l-10 5" stroke="#22d3ee" />
              <line x1="40" y1="180" x2="40" y2="200" />
              <line x1="25" y1="200" x2="55" y2="200" />
              <line x1="31" y1="206" x2="49" y2="206" />
              <line x1="37" y1="212" x2="43" y2="212" />
            </g>
            <circle cx="95" cy="110" r="3" fill="#34d399" />
            <text x="48" y="12" fontSize="11" fill="#e2e8f0">Vin</text>
            <text x="58" y="70" fontSize="11" fill="#7c6af7">R1</text>
            <text x="58" y="160" fontSize="11" fill="#22d3ee">R2</text>
            <text x="78" y="100" fontSize="11" fill="#34d399">Vout</text>
          </svg>
        </Card>
      </div>
      {ok && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Vout" value={formatSI(vout, "V")} highlight />
          <Stat label="Ratio" value={(vout / v).toFixed(4)} />
          <Stat label="Divider current" value={formatSI(v / (a + b_eff), "A")} />
          <Stat label="Power in R1+R2" value={formatSI((v * v) / (a + b_eff), "W")} />
        </div>
      )}
      <Card>
        <div className="text-xs font-display text-dim uppercase tracking-widest mb-3">Design: find R2 for a target Vout</div>
        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <Field label="Target Vout" unit="V" value={target} onChange={setTarget} />
          <Stat label="R2 needed (with R1 above)" value={formatSI(r2needed, "Ω")} />
        </div>
      </Card>
    </div>
  );
}
