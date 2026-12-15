import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import ToolRenderer from "@/components/ToolRenderer";
import { TOOLS, findTool, subjectBySlug, toolHref, toolsFor } from "@/lib/tools";
import clsx from "clsx";

export const dynamicParams = false;

type Params = { params: { subject: string; tool: string } };

export function generateStaticParams() {
  return TOOLS.map(t => ({ subject: t.subject, tool: t.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const t = findTool(params.subject, params.tool);
  return t ? { title: t.name, description: t.description } : {};
}

export default function ToolPage({ params }: Params) {
  const tool = findTool(params.subject, params.tool);
  const subject = subjectBySlug(params.subject);
  if (!tool || !subject) notFound();
  const siblings = toolsFor(subject.slug);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-[200px_1fr] gap-8">
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <Link href={`/${subject.slug}`} className="text-xs font-display uppercase tracking-widest" style={{ color: subject.color }}>
            {subject.emoji} {subject.name}
          </Link>
          <nav className="mt-3 flex flex-col gap-0.5 border-l border-border">
            {siblings.map(t => (
              <Link
                key={t.slug}
                href={toolHref(t)}
                className={clsx(
                  "pl-3 py-1.5 text-sm -ml-px border-l-2 transition-colors",
                  t.slug === tool.slug ? "text-white" : "border-transparent text-dim hover:text-text"
                )}
                style={t.slug === tool.slug ? { borderColor: subject.color } : undefined}
              >
                {t.name}
              </Link>
            ))}
          </nav>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center gap-1 text-xs text-muted font-mono mb-6">
          <Link href="/" className="hover:text-text">Home</Link>
          <ChevronRight size={12} />
          <Link href={`/${subject.slug}`} className="hover:text-text">{subject.name}</Link>
          <ChevronRight size={12} />
          <span className="text-dim">{tool.name}</span>
        </div>
        <ToolRenderer id={`${subject.slug}/${tool.slug}`} />
      </div>
    </main>
  );
}
