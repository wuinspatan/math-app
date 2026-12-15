import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { subjectBySlug, toolHref, type Tool } from "@/lib/tools";

export default function ToolCard({ tool, showSubject }: { tool: Tool; showSubject?: boolean }) {
  const subject = subjectBySlug(tool.subject)!;
  return (
    <Link
      href={toolHref(tool)}
      className="group relative block bg-surface border border-border rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
      style={{ ["--c" as string]: subject.color }}
    >
      <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-xl opacity-60 group-hover:opacity-100" style={{ background: subject.color }} />
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg text-text group-hover:text-white">{tool.name}</h3>
        <ArrowUpRight size={16} className="text-muted group-hover:text-[var(--c)] transition-colors shrink-0 mt-1" />
      </div>
      <p className="text-sm text-dim mt-1.5 leading-relaxed">{tool.description}</p>
      <div className="flex gap-2 mt-3 text-[11px] font-mono">
        {showSubject && (
          <span className="px-2 py-0.5 rounded-full border" style={{ borderColor: `${subject.color}55`, color: subject.color }}>
            {subject.name}
          </span>
        )}
        {tool.isNew && <span className="px-2 py-0.5 rounded-full bg-green/10 text-green border border-green/30">new</span>}
      </div>
    </Link>
  );
}
