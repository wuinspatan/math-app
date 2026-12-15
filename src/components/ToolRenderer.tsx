"use client";

import dynamic from "next/dynamic";

const loading = () => <div className="h-64 rounded-xl bg-surface/50 border border-border animate-pulse" />;

// Each tool is code-split so a tool page only loads its own calculator.
const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  "math/equation-solver": dynamic(() => import("@/components/tools/EquationSolver"), { loading }),
  "math/unit-converter": dynamic(() => import("@/components/tools/UnitConverter"), { loading }),
  "math/base-converter": dynamic(() => import("@/components/features/Converter"), { loading }),
  "math/matrix": dynamic(() => import("@/components/features/Matrix"), { loading }),
  "calculus/derivatives": dynamic(() => import("@/components/features/Calculus"), { loading }),
  "calculus/integrals": dynamic(() => import("@/components/tools/Integral"), { loading }),
  "calculus/limits": dynamic(() => import("@/components/features/Limit"), { loading }),
  "calculus/laplace": dynamic(() => import("@/components/features/Laplace"), { loading }),
  "physics/kinematics": dynamic(() => import("@/components/tools/Kinematics"), { loading }),
  "physics/projectile": dynamic(() => import("@/components/tools/Projectile"), { loading }),
  "electrical/ohms-law": dynamic(() => import("@/components/tools/OhmsLaw"), { loading }),
  "electrical/resistor-color-code": dynamic(() => import("@/components/tools/ResistorColor"), { loading }),
  "electrical/series-parallel": dynamic(() => import("@/components/tools/SeriesParallel"), { loading }),
  "electronics/rc-circuit": dynamic(() => import("@/components/tools/RCCircuit"), { loading }),
  "electronics/rlc-resonance": dynamic(() => import("@/components/tools/RLCResonance"), { loading }),
  "electronics/voltage-divider": dynamic(() => import("@/components/tools/VoltageDivider"), { loading }),
};

export default function ToolRenderer({ id }: { id: string }) {
  const Component = TOOL_COMPONENTS[id];
  return Component ? <Component /> : <p className="text-dim">This tool is coming soon.</p>;
}
