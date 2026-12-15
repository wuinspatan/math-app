"use client";

import { useState } from "react";
import { integrate, type IntegralResult } from "@/lib/api";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorMessage from "@/components/ui/ErrorMessage";
import ToolHeader from "@/components/ui/ToolHeader";
import MathSteps from "@/components/ui/MathSteps";
import { BlockMath, InlineMath } from "react-katex";

const EXAMPLES = [
  { label: "x^2 + 3x", expr: "x^2 + 3x" },
  { label: "\\sin x \;[0,\\pi]", expr: "sin(x)", a: "0", b: "pi" },
  { label: "x e^x", expr: "x*e^x" },
  { label: "\\tfrac{1}{x}", expr: "1/x" },
  { label: "\\tfrac{1}{x^2}\;[1,\\infty]", expr: "1/x^2", a: "1", b: "oo" },
  { label: "\\tfrac{1}{1+x^2}", expr: "1/(1+x^2)" },
];

const input = "w-full bg-bg border border-border rounded-xl px-4 py-3 font-mono text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function Integral() {
  const [expr, setExpr] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<IntegralResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(e = expr, lo = a, hi = b) {
    if (!e.trim()) { setError("Please enter a function."); return; }
    if (!!lo.trim() !== !!hi.trim()) { setError("Enter both limits for a definite integral, or neither."); return; }
    setError(""); setLoading(true);
    try { setResult(await integrate(e, lo, hi)); }
    catch (err) { setError(err instanceof Error ? err.message : "Computation failed"); setResult(null); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Integrals">
        Find antiderivatives <InlineMath math="\int f(x)\,dx" /> or definite integrals{" "}
        <InlineMath math="\int_a^b f(x)\,dx" /> with step-by-step working. Leave the limits empty for an indefinite
        integral.
      </ToolHeader>
      <Card className="space-y-4">
        <div className="grid sm:grid-cols-[1fr_110px_110px_auto] gap-3 items-end">
          <label>
            <span className="text-xs font-display text-dim uppercase tracking-widest mb-1.5 block">f(x)</span>
            <input className={input} value={expr} placeholder="e.g. x^2 sin(x)" onChange={e => setExpr(e.target.value)} onKeyDown={e => e.key === "Enter" && run()} />
          </label>
          <label>
            <span className="text-xs font-display text-dim uppercase tracking-widest mb-1.5 block">from a</span>
            <input className={input} value={a} placeholder="—" onChange={e => setA(e.target.value)} onKeyDown={e => e.key === "Enter" && run()} />
          </label>
          <label>
            <span className="text-xs font-display text-dim uppercase tracking-widest mb-1.5 block">to b</span>
            <input className={input} value={b} placeholder="—" onChange={e => setB(e.target.value)} onKeyDown={e => e.key === "Enter" && run()} />
          </label>
          <Button size="lg" loading={loading} onClick={() => run()}>Integrate</Button>
        </div>
        <p className="text-xs text-muted">Write <code>^</code> or <code>**</code> for powers, <code>pi</code>, <code>e</code>, <code>oo</code> for ∞. Implicit multiplication like <code>3x</code> works.</p>
        {error && <ErrorMessage message={error} />}
      </Card>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map(ex => (
          <button key={ex.label}
            onClick={() => { setExpr(ex.expr); setA(ex.a ?? ""); setB(ex.b ?? ""); run(ex.expr, ex.a ?? "", ex.b ?? ""); }}
            className="px-4 py-2 rounded-full border border-border bg-surface/40 text-dim hover:border-accent hover:text-accent-glow transition-all">
            <InlineMath math={ex.label} />
          </button>
        ))}
      </div>
      {result && (
        <div className="space-y-6 animate-slide-up">
          <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6 shadow-glow-sm">
            <p className="text-xs font-display text-accent uppercase tracking-[0.2em] mb-2">Result</p>
            <div className="text-2xl sm:text-3xl text-white overflow-x-auto"><BlockMath math={result.result_latex} /></div>
            {result.numeric && <p className="text-dim font-mono">≈ {result.numeric}</p>}
          </div>
          <Card>
            <h3 className="text-xs font-display text-dim uppercase tracking-[0.2em] mb-6">Step-by-step</h3>
            <MathSteps steps={result.steps} />
          </Card>
        </div>
      )}
    </div>
  );
}
