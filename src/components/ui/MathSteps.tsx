"use client";

import { BlockMath } from "react-katex";

/** Numbered list of LaTeX derivation steps. */
export default function MathSteps({ steps }: { steps: string[] }) {
  return (
    <div className="space-y-5">
      {steps.map((step, i) => (
        <div key={i} className="flex gap-4 items-start animate-slide-up" style={{ animationDelay: `${i * 70}ms` }}>
          <span className="shrink-0 w-8 h-8 rounded-full bg-accent/20 border border-accent/40 text-accent text-xs font-display flex items-center justify-center mt-1">
            {i + 1}
          </span>
          <div className="flex-1 overflow-x-auto py-1"><BlockMath math={step} /></div>
        </div>
      ))}
    </div>
  );
}
