import clsx from "clsx";

/** A labelled result value. */
export default function Stat({ label, value, sub, highlight }: {
  label: string; value: React.ReactNode; sub?: React.ReactNode; highlight?: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-xl border px-4 py-3",
        highlight ? "bg-accent/10 border-accent/30" : "bg-bg border-border"
      )}
    >
      <div className="text-xs font-display text-dim uppercase tracking-widest">{label}</div>
      <div className={clsx("font-mono mt-1 break-all", highlight ? "text-2xl text-white" : "text-lg text-text")}>
        {value}
      </div>
      {sub && <div className="text-xs text-muted mt-0.5">{sub}</div>}
    </div>
  );
}
