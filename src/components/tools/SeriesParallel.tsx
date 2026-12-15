"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import Card from "@/components/ui/Card";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import Button from "@/components/ui/Button";
import { formatSI, parseSI, isNum } from "@/lib/format";
import clsx from "clsx";
import { InlineMath } from "react-katex";

type Kind = "R" | "C" | "L";
const META: Record<Kind, { name: string; unit: string; sym: string }> = {
  R: { name: "Resistors", unit: "Ω", sym: "R" },
  C: { name: "Capacitors", unit: "F", sym: "C" },
  L: { name: "Inductors", unit: "H", sym: "L" },
};

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const recip = (xs: number[]) => 1 / sum(xs.map(x => 1 / x));

/** Series and parallel totals. Capacitors combine the opposite way to R and L. */
export function combine(kind: Kind, values: number[]) {
  return kind === "C"
    ? { series: recip(values), parallel: sum(values) }
    : { series: sum(values), parallel: recip(values) };
}

export default function SeriesParallel() {
  const [kind, setKind] = useState<Kind>("R");
  const [items, setItems] = useState(["100", "220", "470"]);
  const nums = items.map(parseSI).filter(v => isNum(v) && v > 0);
  const res = nums.length ? combine(kind, nums) : null;
  const m = META[kind];

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Series & Parallel">
        Combine resistors, capacitors or inductors. For resistors and inductors{" "}
        <InlineMath math="X_s = \sum X_i" /> and <InlineMath math="\tfrac{1}{X_p} = \sum \tfrac{1}{X_i}" />;
        capacitors work the other way round.
      </ToolHeader>
      <Card className="space-y-4">
        <div className="flex gap-2">
          {(Object.keys(META) as Kind[]).map(k => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={clsx(
                "px-4 py-1.5 rounded-full text-sm font-display border",
                kind === k ? "bg-accent text-white border-accent" : "border-border text-dim hover:text-text"
              )}
            >
              {META[k].name}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {items.map((v, i) => (
            <div key={i} className="flex items-center bg-bg border border-border rounded-lg focus-within:border-accent">
              <span className="pl-3 text-xs font-mono text-accent">{m.sym}{i + 1}</span>
              <input
                value={v}
                onChange={e => setItems(s => s.map((x, j) => (j === i ? e.target.value : x)))}
                className="w-full bg-transparent px-2 py-2.5 font-mono outline-none"
                placeholder={kind === "R" ? "1k" : kind === "C" ? "10u" : "1m"}
              />
              <span className="text-dim text-sm font-mono">{m.unit}</span>
              <button aria-label="remove" onClick={() => setItems(s => s.filter((_, j) => j !== i))} className="px-2 text-muted hover:text-red">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={() => setItems(s => [...s, ""])}>
          <Plus size={14} /> Add {m.name.toLowerCase().slice(0, -1)}
        </Button>
      </Card>
      {res && (
        <div className="grid sm:grid-cols-2 gap-3 animate-fade-in">
          <Stat label="Series total" value={formatSI(res.series, m.unit)} highlight />
          <Stat label="Parallel total" value={formatSI(res.parallel, m.unit)} highlight />
        </div>
      )}
    </div>
  );
}
