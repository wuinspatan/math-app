"use client";

import { useState } from "react";
import clsx from "clsx";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import LineChart from "@/components/ui/LineChart";
import { formatSI, parseSI, isNum } from "@/lib/format";
import { InlineMath } from "react-katex";

/** Capacitor voltage at time t for charging from 0 or discharging from Vs. */
export function rcVoltage(vs: number, tau: number, t: number, charging: boolean) {
  return charging ? vs * (1 - Math.exp(-t / tau)) : vs * Math.exp(-t / tau);
}

export default function RCCircuit() {
  const [R, setR] = useState("10k");
  const [C, setC] = useState("100u");
  const [V, setV] = useState("5");
  const [mode, setMode] = useState<"charge" | "discharge">("charge");

  const r = parseSI(R), c = parseSI(C), vs = parseSI(V);
  const ok = [r, c, vs].every(isNum) && r > 0 && c > 0;
  const tau = r * c;
  const charging = mode === "charge";

  const N = 160;
  const vPts: [number, number][] = ok
    ? Array.from({ length: N + 1 }, (_, i) => { const t = (5 * tau * i) / N; return [t, rcVoltage(vs, tau, t, charging)]; })
    : [];
  // Current magnitude is (Vs/R)·e^(-t/τ) in both modes; plotted as I·R so it shares the volts axis.
  const iPts: [number, number][] = vPts.map(([t]) => [t, vs * Math.exp(-t / tau)]);

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="RC Circuit">
        Time constant <InlineMath math="\tau = RC" />. Charging:{" "}
        <InlineMath math="V_C = V_s(1-e^{-t/\tau})" />, discharging: <InlineMath math="V_C = V_s e^{-t/\tau}" />.
        After about <InlineMath math="5\tau" /> the capacitor is effectively fully charged or empty.
      </ToolHeader>
      <Card className="space-y-4">
        <div className="flex gap-2">
          {(["charge", "discharge"] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={clsx(
                "px-4 py-1.5 rounded-full text-sm font-display border capitalize",
                mode === m ? "bg-accent text-white border-accent" : "border-border text-dim hover:text-text"
              )}
            >
              {m === "charge" ? "Charging" : "Discharging"}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Resistance R" unit="Ω" value={R} onChange={setR} />
          <Field label="Capacitance C" unit="F" value={C} onChange={setC} />
          <Field label={charging ? "Supply Vs" : "Initial voltage V₀"} unit="V" value={V} onChange={setV} />
        </div>
      </Card>
      {ok && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="τ = RC" value={formatSI(tau, "s")} highlight />
            <Stat label="5τ (settled)" value={formatSI(5 * tau, "s")} />
            <Stat label={charging ? "V at 1τ (63.2%)" : "V at 1τ (36.8%)"} value={formatSI(rcVoltage(vs, tau, tau, charging), "V")} />
            <Stat label="Peak current" value={formatSI(vs / r, "A")} sub="at t = 0" />
          </div>
          <Card>
            <div className="text-xs font-display text-dim uppercase tracking-widest mb-2">Capacitor voltage and current</div>
            <LineChart
              series={[
                { points: vPts, color: "#7c6af7", label: "V_C (V)" },
                { points: iPts, color: "#22d3ee", label: "I·R (V)", dashed: true },
              ]}
              markers={[1, 2, 3, 4].map(k => ({ x: k * tau, label: `${k}τ` }))}
              xLabel="time (s)"
              yLabel="volts"
              formatX={v => formatSI(v, "s", 2)}
            />
          </Card>
        </>
      )}
    </div>
  );
}
