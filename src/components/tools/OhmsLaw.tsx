"use client";

import { useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import Button from "@/components/ui/Button";
import { formatSI, parseSI, isNum } from "@/lib/format";
import { InlineMath } from "react-katex";

type Key = "V" | "I" | "R" | "P";

/** Given any two of V, I, R, P, compute the other two. */
export function solveOhm(known: Partial<Record<Key, number>>): Record<Key, number> | null {
  const k = Object.fromEntries(Object.entries(known).filter(([, v]) => isNum(v as number))) as Partial<Record<Key, number>>;
  const { V, I, R, P } = k;
  if (V !== undefined && I !== undefined) return { V, I, R: V / I, P: V * I };
  if (V !== undefined && R !== undefined) return { V, R, I: V / R, P: (V * V) / R };
  if (V !== undefined && P !== undefined) return { V, P, I: P / V, R: (V * V) / P };
  if (I !== undefined && R !== undefined) return { I, R, V: I * R, P: I * I * R };
  if (I !== undefined && P !== undefined) return { I, P, V: P / I, R: P / (I * I) };
  if (R !== undefined && P !== undefined) return { R, P, V: Math.sqrt(P * R), I: Math.sqrt(P / R) };
  return null;
}

const FIELDS: { key: Key; label: string; unit: string; ph: string }[] = [
  { key: "V", label: "Voltage V", unit: "V", ph: "12" },
  { key: "I", label: "Current I", unit: "A", ph: "0.5" },
  { key: "R", label: "Resistance R", unit: "Ω", ph: "4.7k" },
  { key: "P", label: "Power P", unit: "W", ph: "2" },
];

export default function OhmsLaw() {
  const [vals, setVals] = useState<Record<Key, string>>({ V: "12", I: "", R: "220", P: "" });
  const filled = FIELDS.filter(f => isNum(parseSI(vals[f.key])));
  const result = useMemo(() => {
    if (filled.length !== 2) return null;
    return solveOhm(Object.fromEntries(filled.map(f => [f.key, parseSI(vals[f.key])])));
  }, [vals]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Ohm's Law & Power">
        Fill in any <b>two</b> values and the other two are calculated. Uses{" "}
        <InlineMath math="V = IR" /> and <InlineMath math="P = VI = I^2R = V^2/R" />. You can type SI
        prefixes like <code>4.7k</code>, <code>10m</code> or <code>2u</code>.
      </ToolHeader>
      <Card>
        <div className="grid sm:grid-cols-2 gap-4">
          {FIELDS.map(f => (
            <Field
              key={f.key}
              label={f.label}
              unit={f.unit}
              placeholder={f.ph}
              value={vals[f.key]}
              onChange={v => setVals(s => ({ ...s, [f.key]: v }))}
            />
          ))}
        </div>
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted">
            {filled.length < 2 && "Enter two values."}
            {filled.length > 2 && "Too many values: clear one so exactly two are filled."}
            {filled.length === 2 && `Solving from ${filled.map(f => f.key).join(" and ")}.`}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setVals({ V: "", I: "", R: "", P: "" })}>Clear</Button>
        </div>
      </Card>
      {result && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in">
          <Stat label="Voltage" value={formatSI(result.V, "V")} highlight={!filled.some(f => f.key === "V")} />
          <Stat label="Current" value={formatSI(result.I, "A")} highlight={!filled.some(f => f.key === "I")} />
          <Stat label="Resistance" value={formatSI(result.R, "Ω")} highlight={!filled.some(f => f.key === "R")} />
          <Stat label="Power" value={formatSI(result.P, "W")} highlight={!filled.some(f => f.key === "P")} />
        </div>
      )}
    </div>
  );
}
