"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowLeftRight } from "lucide-react";
import Card from "@/components/ui/Card";
import ToolHeader from "@/components/ui/ToolHeader";
import { trim } from "@/lib/format";

type Unit = { name: string; sym: string; factor?: number; to?: (v: number) => number; from?: (v: number) => number };

/** Each unit's factor converts it to the category's base unit (first entry). */
export const CATEGORIES: Record<string, Unit[]> = {
  Length: [
    { name: "metre", sym: "m", factor: 1 }, { name: "kilometre", sym: "km", factor: 1e3 },
    { name: "centimetre", sym: "cm", factor: 1e-2 }, { name: "millimetre", sym: "mm", factor: 1e-3 },
    { name: "micrometre", sym: "µm", factor: 1e-6 }, { name: "inch", sym: "in", factor: 0.0254 },
    { name: "foot", sym: "ft", factor: 0.3048 }, { name: "yard", sym: "yd", factor: 0.9144 },
    { name: "mile", sym: "mi", factor: 1609.344 }, { name: "nautical mile", sym: "nmi", factor: 1852 },
    { name: "light-year", sym: "ly", factor: 9.4607304725808e15 },
  ],
  Mass: [
    { name: "kilogram", sym: "kg", factor: 1 }, { name: "gram", sym: "g", factor: 1e-3 },
    { name: "milligram", sym: "mg", factor: 1e-6 }, { name: "tonne", sym: "t", factor: 1e3 },
    { name: "pound", sym: "lb", factor: 0.45359237 }, { name: "ounce", sym: "oz", factor: 0.028349523125 },
  ],
  Time: [
    { name: "second", sym: "s", factor: 1 }, { name: "millisecond", sym: "ms", factor: 1e-3 },
    { name: "microsecond", sym: "µs", factor: 1e-6 }, { name: "minute", sym: "min", factor: 60 },
    { name: "hour", sym: "h", factor: 3600 }, { name: "day", sym: "d", factor: 86400 },
  ],
  Temperature: [
    { name: "kelvin", sym: "K", to: v => v, from: v => v },
    { name: "celsius", sym: "°C", to: v => v + 273.15, from: v => v - 273.15 },
    { name: "fahrenheit", sym: "°F", to: v => ((v - 32) * 5) / 9 + 273.15, from: v => ((v - 273.15) * 9) / 5 + 32 },
  ],
  Speed: [
    { name: "metre/second", sym: "m/s", factor: 1 }, { name: "kilometre/hour", sym: "km/h", factor: 1 / 3.6 },
    { name: "mile/hour", sym: "mph", factor: 0.44704 }, { name: "knot", sym: "kn", factor: 1852 / 3600 },
  ],
  Energy: [
    { name: "joule", sym: "J", factor: 1 }, { name: "kilojoule", sym: "kJ", factor: 1e3 },
    { name: "calorie", sym: "cal", factor: 4.184 }, { name: "kilocalorie", sym: "kcal", factor: 4184 },
    { name: "watt-hour", sym: "Wh", factor: 3600 }, { name: "kilowatt-hour", sym: "kWh", factor: 3.6e6 },
    { name: "electronvolt", sym: "eV", factor: 1.602176634e-19 },
  ],
  Power: [
    { name: "watt", sym: "W", factor: 1 }, { name: "kilowatt", sym: "kW", factor: 1e3 },
    { name: "megawatt", sym: "MW", factor: 1e6 }, { name: "horsepower", sym: "hp", factor: 745.69987158227 },
  ],
  Pressure: [
    { name: "pascal", sym: "Pa", factor: 1 }, { name: "kilopascal", sym: "kPa", factor: 1e3 },
    { name: "bar", sym: "bar", factor: 1e5 }, { name: "atmosphere", sym: "atm", factor: 101325 },
    { name: "psi", sym: "psi", factor: 6894.757293168 }, { name: "mmHg", sym: "mmHg", factor: 133.322387415 },
  ],
  Area: [
    { name: "square metre", sym: "m²", factor: 1 }, { name: "square kilometre", sym: "km²", factor: 1e6 },
    { name: "square centimetre", sym: "cm²", factor: 1e-4 }, { name: "hectare", sym: "ha", factor: 1e4 },
    { name: "acre", sym: "ac", factor: 4046.8564224 }, { name: "square foot", sym: "ft²", factor: 0.09290304 },
  ],
  Volume: [
    { name: "cubic metre", sym: "m³", factor: 1 }, { name: "litre", sym: "L", factor: 1e-3 },
    { name: "millilitre", sym: "mL", factor: 1e-6 }, { name: "US gallon", sym: "gal", factor: 0.003785411784 },
    { name: "cubic foot", sym: "ft³", factor: 0.028316846592 },
  ],
  Angle: [
    { name: "radian", sym: "rad", factor: 1 }, { name: "degree", sym: "°", factor: Math.PI / 180 },
    { name: "gradian", sym: "grad", factor: Math.PI / 200 }, { name: "revolution", sym: "rev", factor: 2 * Math.PI },
  ],
  Data: [
    { name: "byte", sym: "B", factor: 1 }, { name: "bit", sym: "bit", factor: 1 / 8 },
    { name: "kilobyte", sym: "kB", factor: 1e3 }, { name: "megabyte", sym: "MB", factor: 1e6 },
    { name: "gigabyte", sym: "GB", factor: 1e9 }, { name: "kibibyte", sym: "KiB", factor: 1024 },
    { name: "mebibyte", sym: "MiB", factor: 1024 ** 2 }, { name: "gibibyte", sym: "GiB", factor: 1024 ** 3 },
  ],
};

export function convertUnit(value: number, from: Unit, to: Unit): number {
  const base = from.to ? from.to(value) : value * (from.factor ?? 1);
  return to.from ? to.from(base) : base / (to.factor ?? 1);
}

export default function UnitConverter() {
  const [cat, setCat] = useState("Length");
  const units = CATEGORIES[cat];
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(1);
  const [value, setValue] = useState("1");

  const v = parseFloat(value);
  const out = Number.isFinite(v) ? convertUnit(v, units[from], units[to]) : NaN;

  const sel = "bg-bg border border-border rounded-lg px-3 py-2.5 text-text outline-none focus:border-accent w-full";

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Unit Converter">Convert between metric, imperial and scientific units in {Object.keys(CATEGORIES).length} categories.</ToolHeader>
      <div className="flex flex-wrap gap-2">
        {Object.keys(CATEGORIES).map(c => (
          <button
            key={c}
            onClick={() => { setCat(c); setFrom(0); setTo(1); }}
            className={clsx(
              "px-3 py-1.5 rounded-full text-sm font-display border",
              c === cat ? "bg-accent text-white border-accent" : "border-border text-dim hover:text-text"
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <Card>
        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-2">
            <input value={value} onChange={e => setValue(e.target.value)} inputMode="decimal"
              className="w-full bg-bg border border-border rounded-lg px-3 py-3 font-mono text-2xl outline-none focus:border-accent" />
            <select className={sel} value={from} onChange={e => setFrom(+e.target.value)}>
              {units.map((u, i) => <option key={u.name} value={i}>{u.name} ({u.sym})</option>)}
            </select>
          </div>
          <button aria-label="swap units" onClick={() => { setFrom(to); setTo(from); }}
            className="mb-2 p-3 rounded-full border border-border text-dim hover:text-accent hover:border-accent self-center">
            <ArrowLeftRight size={18} />
          </button>
          <div className="space-y-2">
            <div className="w-full bg-accent/10 border border-accent/30 rounded-lg px-3 py-3 font-mono text-2xl text-white break-all">
              {trim(out, 8)}
            </div>
            <select className={sel} value={to} onChange={e => setTo(+e.target.value)}>
              {units.map((u, i) => <option key={u.name} value={i}>{u.name} ({u.sym})</option>)}
            </select>
          </div>
        </div>
      </Card>
      {Number.isFinite(v) && (
        <Card>
          <div className="text-xs font-display text-dim uppercase tracking-widest mb-3">
            {trim(v, 8)} {units[from].sym} in every {cat.toLowerCase()} unit
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 font-mono text-sm">
            {units.map(u => (
              <div key={u.name} className="flex justify-between border-b border-border/50 py-1.5">
                <span className="text-dim">{u.name}</span>
                <span>{trim(convertUnit(v, units[from], u), 6)} {u.sym}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
