import Link from "next/link";

export default function NotFound() {
  return (
    <main className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="text-6xl font-display text-accent mb-4">404</div>
      <p className="text-dim mb-6">That page doesn&apos;t exist. Maybe it&apos;s a limit that diverges.</p>
      <Link href="/" className="text-accent hover:text-accent-glow font-display">Back to all tools →</Link>
    </main>
  );
}
