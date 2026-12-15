"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Github, Menu, X } from "lucide-react";
import clsx from "clsx";
import { SUBJECTS } from "@/lib/tools";

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (slug: string) => path === `/${slug}` || path.startsWith(`/${slug}/`);

  return (
    <header className="border-b border-border bg-surface/70 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0" onClick={() => setOpen(false)}>
          <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/40 flex items-center justify-center text-accent font-display text-sm">
            M
          </div>
          <span className="font-display text-text tracking-tight">Math<span className="text-accent">Wolfram</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {SUBJECTS.map(s => (
            <Link
              key={s.slug}
              href={`/${s.slug}`}
              className={clsx(
                "px-3 py-1.5 rounded-md text-sm font-display transition-colors",
                active(s.slug) ? "text-white bg-white/5" : "text-dim hover:text-text"
              )}
              style={active(s.slug) ? { boxShadow: `inset 0 -2px 0 ${s.color}` } : undefined}
            >
              {s.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a href="https://github.com/wuinspatan/math-app" target="_blank" rel="noopener noreferrer"
            className="text-muted hover:text-text transition-colors" aria-label="GitHub">
            <Github size={18} />
          </a>
          <button className="md:hidden text-dim" onClick={() => setOpen(o => !o)} aria-label="menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="md:hidden border-t border-border px-4 py-2 grid grid-cols-2 gap-1">
          {SUBJECTS.map(s => (
            <Link key={s.slug} href={`/${s.slug}`} onClick={() => setOpen(false)}
              className={clsx("px-3 py-2 rounded-md font-display text-sm", active(s.slug) ? "text-white bg-white/5" : "text-dim")}>
              <span style={{ color: s.color }}>{s.emoji}</span> {s.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
