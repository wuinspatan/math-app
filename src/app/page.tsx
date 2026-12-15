import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HomeSearch from "@/components/HomeSearch";
import ToolCard from "@/components/ToolCard";
import { SUBJECTS, TOOLS, toolsFor } from "@/lib/tools";

export default function Home() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Hero */}
      <section className="pt-14 pb-10">
        <span className="text-xs font-display uppercase tracking-widest text-accent">
          {TOOLS.length} interactive tools · step-by-step
        </span>
        <h1 className="text-4xl sm:text-6xl font-display font-medium text-text leading-tight mt-2 mb-4">
          Math, physics &amp; electronics,<br />
          <span className="bg-gradient-to-r from-accent via-cyan to-green bg-clip-text text-transparent">worked out for you.</span>
        </h1>
        <p className="text-dim max-w-2xl mb-8">
          Solve equations, differentiate and integrate with full working, design circuits, decode resistors and
          plot projectile paths, all in one place.
        </p>
        <HomeSearch />
      </section>

      {/* Subject tiles */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-14">
        {SUBJECTS.map(s => (
          <Link
            key={s.slug}
            href={`/${s.slug}`}
            className="group rounded-xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5"
            style={{ backgroundImage: `radial-gradient(circle at 100% 0%, ${s.color}22, transparent 60%)` }}
          >
            <div className="text-3xl mb-3" style={{ color: s.color }}>{s.emoji}</div>
            <div className="font-display text-text">{s.name}</div>
            <div className="text-xs text-dim mt-0.5">{toolsFor(s.slug).length} tools</div>
          </Link>
        ))}
      </section>

      {/* Tools grouped by subject */}
      {SUBJECTS.map(s => (
        <section key={s.slug} className="mb-12">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-2xl font-display text-text flex items-center gap-3">
                <span style={{ color: s.color }}>{s.emoji}</span> {s.name}
              </h2>
              <p className="text-sm text-dim">{s.tagline}</p>
            </div>
            <Link href={`/${s.slug}`} className="text-sm text-dim hover:text-text flex items-center gap-1 font-display">
              All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {toolsFor(s.slug).map(t => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </section>
      ))}
    </main>
  );
}
