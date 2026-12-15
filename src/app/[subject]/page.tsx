import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ToolCard from "@/components/ToolCard";
import { SUBJECTS, subjectBySlug, toolsFor } from "@/lib/tools";

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.map(s => ({ subject: s.slug }));
}

export function generateMetadata({ params }: { params: { subject: string } }): Metadata {
  const s = subjectBySlug(params.subject);
  return s ? { title: `${s.name} tools`, description: s.tagline } : {};
}

export default function SubjectPage({ params }: { params: { subject: string } }) {
  const s = subjectBySlug(params.subject);
  if (!s) notFound();
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-5xl mb-4" style={{ color: s.color }}>{s.emoji}</div>
      <h1 className="text-4xl font-display text-text mb-2">{s.name}</h1>
      <p className="text-dim mb-10">{s.tagline}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {toolsFor(s.slug).map(t => <ToolCard key={t.slug} tool={t} />)}
      </div>
    </main>
  );
}
