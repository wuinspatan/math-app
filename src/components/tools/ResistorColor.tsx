"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import { formatSI } from "@/lib/format";
import clsx from "clsx";

type Color = { name: string; hex: string; digit?: number; mult?: number; tol?: number; text?: string };

export const COLORS: Color[] = [
  { name: "Black",  hex: "#111111", digit: 0, mult: 1, text: "#fff" },
  { name: "Brown",  hex: "#7b3f00", digit: 1, mult: 10, tol: 1, text: "#fff" },
  { name: "Red",    hex: "#d32f2f", digit: 2, mult: 100, tol: 2, text: "#fff" },
  { name: "Orange", hex: "#f57c00", digit: 3, mult: 1e3 },
  { name: "Yellow", hex: "#fbc02d", digit: 4, mult: 1e4 },
  { name: "Green",  hex: "#388e3c", digit: 5, mult: 1e5, tol: 0.5, text: "#fff" },
  { name: "Blue",   hex: "#1976d2", digit: 6, mult: 1e6, tol: 0.25, text: "#fff" },
  { name: "Violet", hex: "#7b1fa2", digit: 7, mult: 1e7, tol: 0.1, text: "#fff" },
  { name: "Grey",   hex: "#9e9e9e", digit: 8, mult: 1e8, tol: 0.05 },
  { name: "White",  hex: "#f5f5f5", digit: 9, mult: 1e9 },
  { name: "Gold",   hex: "#c9a227", mult: 0.1, tol: 5 },
  { name: "Silver", hex: "#c0c0c0", mult: 0.01, tol: 10 },
];

const byName = (n: string) => COLORS.find(c => c.name === n)!;

/** Resistance in ohms from digit bands and a multiplier band. */
export function bandsToOhms(digits: string[], multiplier: string): number {
  const d = digits.reduce((acc, n) => acc * 10 + (byName(n).digit ?? 0), 0);
  return d * (byName(multiplier).mult ?? 1);
}

const multLabel = (m: number) => (m >= 1e9 ? `${m / 1e9}G` : m >= 1e6 ? `${m / 1e6}M` : m >= 1e3 ? `${m / 1e3}k` : `${m}`);

function Picker({ label, options, value, onChange, show }: {
  label: string; options: Color[]; value: string; onChange: (v: string) => void; show: "digit" | "mult" | "tol";
}) {
  return (
    <div>
      <div className="text-xs font-display text-dim uppercase tracking-widest mb-2">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {options.map(c => (
          <button
            key={c.name}
            onClick={() => onChange(c.name)}
            title={c.name}
            className={clsx(
              "min-w-9 h-9 px-1 rounded-md border-2 text-[10px] font-mono transition-transform",
              value === c.name ? "border-white scale-110 shadow-glow" : "border-transparent hover:scale-105"
            )}
            style={{ background: c.hex, color: c.text ?? "#000" }}
          >
            {show === "digit" ? c.digit : show === "mult" ? `×${multLabel(c.mult!)}` : `${c.tol}%`}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ResistorColor() {
  const [bands, setBands] = useState<4 | 5>(4);
  const [d, setD] = useState(["Yellow", "Violet", "Black"]);
  const [mult, setMult] = useState("Red");
  const [tol, setTol] = useState("Gold");

  const digits = d.slice(0, bands - 2);
  const ohms = bandsToOhms(digits, mult);
  const t = byName(tol).tol ?? 0;
  const stripes = [...digits, mult, tol];

  const digitOpts = COLORS.filter(c => c.digit !== undefined);
  const multOpts = COLORS.filter(c => c.mult !== undefined);
  const tolOpts = COLORS.filter(c => c.tol !== undefined);

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Resistor Color Code">
        Pick the band colors to read a resistor&apos;s value and tolerance. Read from the end opposite the
        gold or silver tolerance band.
      </ToolHeader>

      <Card className="flex flex-col items-center gap-6">
        <div className="flex gap-2">
          {[4, 5].map(n => (
            <button
              key={n}
              onClick={() => setBands(n as 4 | 5)}
              className={clsx(
                "px-4 py-1.5 rounded-full text-sm font-display border",
                bands === n ? "bg-accent text-white border-accent" : "border-border text-dim hover:text-text"
              )}
            >
              {n} bands
            </button>
          ))}
        </div>

        {/* Resistor drawing */}
        <svg viewBox="0 0 420 110" className="w-full max-w-lg" aria-label="resistor">
          <line x1="0" y1="55" x2="80" y2="55" stroke="#9ca3af" strokeWidth="5" />
          <line x1="340" y1="55" x2="420" y2="55" stroke="#9ca3af" strokeWidth="5" />
          <rect x="70" y="18" width="280" height="74" rx="30" fill="#d9c7a1" />
          {stripes.map((name, i) => {
            const isTol = i === stripes.length - 1;
            const x = isTol ? 300 : 110 + i * (bands === 4 ? 45 : 38);
            return <rect key={i} x={x} y="18" width="18" height="74" fill={byName(name).hex} />;
          })}
        </svg>

        <div className="text-center">
          <div className="text-4xl font-mono text-white">{formatSI(ohms, "Ω", 4)}</div>
          <div className="text-dim mt-1">± {t}%</div>
        </div>
      </Card>

      <Card className="space-y-5">
        {digits.map((_, i) => (
          <Picker
            key={i}
            label={`Band ${i + 1} · digit`}
            options={i === 0 ? digitOpts.filter(c => c.digit !== 0) : digitOpts}
            value={d[i]}
            onChange={v => setD(s => s.map((x, j) => (j === i ? v : x)))}
            show="digit"
          />
        ))}
        <Picker label={`Band ${bands - 1} · multiplier`} options={multOpts} value={mult} onChange={setMult} show="mult" />
        <Picker label={`Band ${bands} · tolerance`} options={tolOpts} value={tol} onChange={setTol} show="tol" />
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Stat label="Nominal" value={formatSI(ohms, "Ω", 4)} highlight />
        <Stat label="Minimum" value={formatSI(ohms * (1 - t / 100), "Ω", 4)} />
        <Stat label="Maximum" value={formatSI(ohms * (1 + t / 100), "Ω", 4)} />
      </div>
    </div>
  );
}
