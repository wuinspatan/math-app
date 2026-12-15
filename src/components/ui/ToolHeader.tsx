/** Title block shown at the top of each calculator. */
export default function ToolHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-3xl font-display font-medium text-text mb-2">{title}</h2>
      {children && <div className="text-dim text-sm max-w-2xl leading-relaxed">{children}</div>}
    </div>
  );
}
