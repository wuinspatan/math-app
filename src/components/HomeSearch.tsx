"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import ToolCard from "@/components/ToolCard";
import { searchTools } from "@/lib/tools";

/** Search box on the home page. Shows matching tools while the user types. */
export default function HomeSearch() {
  const [q, setQ] = useState("");
  const results = q.trim() ? searchTools(q) : [];
  return (
    <div>
      <div className="relative max-w-xl">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search tools: integral, resistor, projectile…"
          className="w-full bg-surface border border-border rounded-xl pl-11 pr-4 py-3.5 text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 placeholder:text-muted"
          aria-label="Search tools"
        />
      </div>
      {q.trim() && (
        <div className="mt-6">
          {results.length === 0 ? (
            <p className="text-dim">No tools match “{q}”.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map(t => <ToolCard key={`${t.subject}/${t.slug}`} tool={t} showSubject />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
