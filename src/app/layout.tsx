import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: {
    default: "MathWolfram – Math, Physics & Electronics Calculators",
    template: "%s · MathWolfram",
  },
  description:
    "Step-by-step calculators for math, calculus, physics, electrical and electronics: derivatives, integrals, equation solver, unit converter, Ohm's law, resistor color codes, RC and RLC circuits, projectile motion and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-bg text-text font-body antialiased min-h-screen grid-bg flex flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border mt-16 py-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted font-mono">
            <span>MathWolfram · Next.js + FastAPI on Vercel</span>
            <span>Developed by wuinspatan</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
