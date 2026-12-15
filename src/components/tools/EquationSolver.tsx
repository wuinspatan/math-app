"use client";

import { useState } from "react";
import { solveEquation, type SolveResult } from "@/lib/api";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorMessage from "@/components/ui/ErrorMessage";
import ToolHeader from "@/components/ui/ToolHeader";
import MathSteps from "@/components/ui/MathSteps";
import { BlockMath } from "react-katex";

const EXAMPLES = ["x^2 - 5x + 6 = 0", "2x + 3 = 11", "x^3 = 8", "x^2 + 2x + 5 = 0", "sin(x) = 1/2", "e^x = 10"];

export default function EquationSolver() {
  const [eq, setEq] = useState("");
  const [result, setResult] = useState<SolveResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(text = eq) {
    if (!text.trim()) { setError("Please enter an equation."); return; }
    setError(""); setLoading(true);
    try { setResult(await solveEquation(text)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not solve"); setResult(null); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <ToolHeader title="Equation Solver">
        Solve equations in <i>x</i>: linear, quadratic (with the discriminant), polynomial, exponential and trig. Real and
        complex roots are shown exactly and as decimals.
      </ToolHeader>
      <Card className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={eq} onChange={e => setEq(e.target.value)} onKeyDown={e => e.key === "Enter" && run()}
            placeholder="e.g. x^2 - 5x + 6 = 0"
            className="flex-1 bg-bg border border-border rounded-xl px-4 py-3 font-mono text-lg outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
          <Button size="lg" loading={loading} onClick={() => run()}>Solve for x</Button>
        </div>
        <p className="text-xs text-muted">Without an <code>=</code> sign the expression is set equal to 0.</p>
        {error && <ErrorMessage message={error} />}
      </Card>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map(ex => (
          <button key={ex} onClick={() => { setEq(ex); run(ex); }}
            className="px-4 py-2 rounded-full border border-border bg-surface/40 text-dim font-mono text-sm hover:border-accent hover:text-accent-glow">
            {ex}
          </button>
        ))}
      </div>
      {result && (
        <div className="space-y-6 animate-slide-up">
          <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6">
            <p className="text-xs font-display text-accent uppercase tracking-[0.2em] mb-3">
              {result.solutions.length === 0 ? "No solutions" : `${result.solutions.length} solution${result.solutions.length > 1 ? "s" : ""}`}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.solutions_latex.map((s, i) => (
                <div key={i} className="bg-bg/60 border border-border rounded-xl px-4 py-2">
                  <div className="text-xl text-white overflow-x-auto"><BlockMath math={`x_{${i + 1}} = ${s}`} /></div>
                  {result.numeric[i] && <div className="text-dim font-mono text-sm">≈ {result.numeric[i]}</div>}
                </div>
              ))}
            </div>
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
