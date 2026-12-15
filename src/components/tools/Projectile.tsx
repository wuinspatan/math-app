"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Stat from "@/components/ui/Stat";
import ToolHeader from "@/components/ui/ToolHeader";
import LineChart from "@/components/ui/LineChart";
import { parseSI, isNum, trim } from "@/lib/format";
import { InlineMath } from "react-katex";

/** Ideal projectile (no air resistance) launched from height h. */
export function projectile(v0: number, angleDeg: number, h: number, g: number) {
  const th = (angleDeg * Math.PI) / 180;
  const vx = v0 * Math.cos(th), vy = v0 * Math.sin(th);
  const T = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g;
  const tPeak = Math.max(vy / g, 0);
  return { vx, vy, T, range: vx * T, hMax: h + vy * tPeak - 0.5 * g * tPeak * tPeak, tPeak, vImpact: Math.hypot(vx, vy - g * T) };
}

export default function Projectile() {
  const [v0, setV0] = useState("25");
  const [ang, setAng] = useState("45");
  const [h, setH] = useState("0");
  const [g, setG] = useState("9.81");

  const V = parseSI(v0), A = parseSI(ang), H = parseSI(h), G = parseSI(g);
  const ok = [V, A, H, G].every(isNum) && V > 0 && G > 0 && H >= 0 && A > -90 && A < 90;
  const p = ok ? projectile(V, A, H, G) : null;

  const path = (angle: number): [number, number][] => {
    const q = projectile(V, angle, H, G);
    return Array.from({ length: 101 }, (_, i) => {
      const t = (q.T * i) / 100;
      return [q.vx * t, H + q.vy * t - 0.5 * G * t * t];
    });
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Projectile Motion">
        Launch an object at speed <InlineMath math="v_0" /> and angle <InlineMath math="\theta" />, ignoring air
        resistance. Horizontal: <InlineMath math="x = v_0\cos\theta\,t" />. Vertical:{" "}
        <InlineMath math="y = h + v_0\sin\theta\,t - \tfrac12 g t^2" />.
      </ToolHeader>
      <Card className="space-y-4">
        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Launch speed v₀" unit="m/s" value={v0} onChange={setV0} />
          <Field label="Angle θ" unit="°" value={ang} onChange={setAng} />
          <Field label="Launch height h" unit="m" value={h} onChange={setH} />
          <Field label="Gravity g" unit="m/s²" value={g} onChange={setG} hint="Earth 9.81 · Moon 1.62 · Mars 3.71" />
        </div>
        <input type="range" min={1} max={89} value={isNum(A) ? A : 45} onChange={e => setAng(e.target.value)}
          className="w-full accent-[#7c6af7]" aria-label="angle slider" />
      </Card>
      {p && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Range" value={`${trim(p.range)} m`} highlight />
            <Stat label="Max height" value={`${trim(p.hMax)} m`} />
            <Stat label="Flight time" value={`${trim(p.T)} s`} />
            <Stat label="Impact speed" value={`${trim(p.vImpact)} m/s`} />
          </div>
          <Card>
            <div className="text-xs font-display text-dim uppercase tracking-widest mb-2">Trajectory</div>
            <LineChart
              series={[
                { points: path(A), color: "#7c6af7", label: `θ = ${trim(A)}°` },
                ...(Math.round(A) !== 45 ? [{ points: path(45), color: "#3a3a5c", label: "θ = 45°", dashed: true }] : []),
              ]}
              xLabel="distance (m)"
              yLabel="height (m)"
              equalAspect
            />
          </Card>
        </>
      )}
    </div>
  );
}
