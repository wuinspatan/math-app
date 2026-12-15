"use client";

import clsx from "clsx";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  unit?: string;
  placeholder?: string;
  hint?: string;
  computed?: boolean;
  className?: string;
}

/** Labelled text input used by the calculators. Accepts SI prefixes like 4.7k. */
export default function Field({ label, value, onChange, unit, placeholder, hint, computed, className }: Props) {
  return (
    <label className={clsx("block", className)}>
      <span className="text-xs font-display text-dim uppercase tracking-widest mb-1.5 block">
        {label}
      </span>
      <div
        className={clsx(
          "flex items-center bg-bg border rounded-lg transition-all",
          "focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20",
          computed ? "border-green/40" : "border-border"
        )}
      >
        <input
          type="text"
          inputMode="decimal"
          value={value}
          placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
          className="w-full bg-transparent px-3 py-2.5 font-mono text-text outline-none placeholder:text-muted"
        />
        {unit && <span className="pr-3 text-sm text-dim font-mono whitespace-nowrap">{unit}</span>}
      </div>
      {hint && <span className="text-xs text-muted mt-1 block">{hint}</span>}
    </label>
  );
}
