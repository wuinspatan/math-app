/**
 * Registry of subjects and tools. The home page, subject pages, navigation and
 * search are all generated from this list. To add a tool: create a component in
 * src/components/tools (or features), add it to TOOL_COMPONENTS in
 * src/components/ToolRenderer.tsx, and add an entry here.
 */

export type SubjectSlug = "math" | "calculus" | "physics" | "electrical" | "electronics";

export type Subject = {
  slug: SubjectSlug;
  name: string;
  tagline: string;
  /** Tailwind-safe hex color used for accents on cards and badges. */
  color: string;
  emoji: string;
};

export type Tool = {
  slug: string;
  subject: SubjectSlug;
  name: string;
  description: string;
  keywords: string[];
  /** True when the tool needs the Python backend (symbolic math). */
  server?: boolean;
  isNew?: boolean;
};

export const SUBJECTS: Subject[] = [
  { slug: "math", name: "Math", tagline: "Algebra, number systems, matrices and units", color: "#7c6af7", emoji: "∑" },
  { slug: "calculus", name: "Calculus", tagline: "Derivatives, integrals, limits and transforms", color: "#22d3ee", emoji: "∫" },
  { slug: "physics", name: "Physics", tagline: "Motion, forces and trajectories", color: "#fbbf24", emoji: "⚛" },
  { slug: "electrical", name: "Electrical", tagline: "Ohm's law, resistors and circuits", color: "#f87171", emoji: "Ω" },
  { slug: "electronics", name: "Electronics", tagline: "RC, RLC and signal circuits", color: "#34d399", emoji: "⏚" },
];

export const TOOLS: Tool[] = [
  // Math
  { slug: "equation-solver", subject: "math", name: "Equation Solver", description: "Solve linear, quadratic and polynomial equations with steps.", keywords: ["algebra", "roots", "quadratic", "solve"], server: true, isNew: true },
  { slug: "unit-converter", subject: "math", name: "Unit Converter", description: "Length, mass, energy, pressure, temperature and more.", keywords: ["units", "metric", "imperial", "convert"], isNew: true },
  { slug: "base-converter", subject: "math", name: "Number Base Converter", description: "Decimal, binary, octal and hexadecimal.", keywords: ["binary", "hex", "octal", "base"], server: true },
  { slug: "matrix", subject: "math", name: "Matrix Calculator", description: "Add, subtract and multiply matrices.", keywords: ["linear algebra", "matrix"], server: true },
  // Calculus
  { slug: "derivatives", subject: "calculus", name: "Derivatives", description: "Differentiate any function with step-by-step rules.", keywords: ["differentiate", "dy/dx", "chain rule"], server: true },
  { slug: "integrals", subject: "calculus", name: "Integrals", description: "Indefinite and definite integrals with working.", keywords: ["integrate", "antiderivative", "area"], server: true, isNew: true },
  { slug: "limits", subject: "calculus", name: "Limits", description: "Evaluate limits as x approaches a value or infinity.", keywords: ["limit", "infinity", "l'hopital"], server: true },
  { slug: "laplace", subject: "calculus", name: "Laplace Transform", description: "Laplace transforms with a table of standard forms.", keywords: ["transform", "s-domain", "differential equations"], server: true },
  // Physics
  { slug: "kinematics", subject: "physics", name: "Kinematics (SUVAT)", description: "Solve constant-acceleration motion from any three values.", keywords: ["velocity", "acceleration", "motion", "suvat"], isNew: true },
  { slug: "projectile", subject: "physics", name: "Projectile Motion", description: "Range, height and flight time with a live trajectory plot.", keywords: ["trajectory", "angle", "range", "gravity"], isNew: true },
  // Electrical
  { slug: "ohms-law", subject: "electrical", name: "Ohm's Law & Power", description: "Find V, I, R or P from any two values.", keywords: ["voltage", "current", "resistance", "power"], isNew: true },
  { slug: "resistor-color-code", subject: "electrical", name: "Resistor Color Code", description: "Read 4- and 5-band resistor values visually.", keywords: ["bands", "resistor", "colour", "tolerance"], isNew: true },
  { slug: "series-parallel", subject: "electrical", name: "Series & Parallel", description: "Combine resistors, capacitors or inductors.", keywords: ["equivalent", "resistance", "capacitance"], isNew: true },
  // Electronics
  { slug: "rc-circuit", subject: "electronics", name: "RC Circuit", description: "Time constant and charge/discharge curves.", keywords: ["capacitor", "time constant", "tau", "charging"], isNew: true },
  { slug: "rlc-resonance", subject: "electronics", name: "RLC Resonance", description: "Resonant frequency, Q factor, bandwidth and response.", keywords: ["resonance", "inductor", "filter", "q factor"], isNew: true },
  { slug: "voltage-divider", subject: "electronics", name: "Voltage Divider", description: "Output voltage, loading, and resistor design.", keywords: ["divider", "potential", "resistor"], isNew: true },
];

export const subjectBySlug = (slug: string) => SUBJECTS.find(s => s.slug === slug);
export const toolsFor = (subject: string) => TOOLS.filter(t => t.subject === subject);
export const findTool = (subject: string, slug: string) => TOOLS.find(t => t.subject === subject && t.slug === slug);
export const toolHref = (t: Tool) => `/${t.subject}/${t.slug}`;

/** Case-insensitive search over name, description, keywords and subject. */
export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  const words = q.split(/\s+/);
  return TOOLS.filter(t => {
    const hay = [t.name, t.description, t.subject, ...t.keywords].join(" ").toLowerCase();
    return words.every(w => hay.includes(w));
  });
}
