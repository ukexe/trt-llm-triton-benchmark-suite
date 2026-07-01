"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Boxes,
  Cpu,
  DollarSign,
  Gauge,
  Home,
  PlayCircle,
  ShieldCheck,
  Settings,
} from "lucide-react";

import { CommandPalette } from "@/components/dashboard/command-palette";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Overview", href: "/platform", icon: Home },
  { label: "Benchmarks", href: "/platform/benchmarks", icon: PlayCircle },
  { label: "Live Run", href: "/platform/live", icon: Activity },
  { label: "Results", href: "/platform/results", icon: BarChart3 },
  { label: "Cost", href: "/platform/cost", icon: DollarSign },
  { label: "Infrastructure", href: "/platform/infrastructure", icon: Boxes },
  { label: "Monitoring", href: "/platform/monitoring", icon: Cpu },
  { label: "Enterprise", href: "/platform/enterprise", icon: ShieldCheck },
  { label: "Settings", href: "/platform/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background text-white">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="fixed inset-0 -z-10 grid-bg opacity-80" />
      <aside
        aria-label="Platform navigation"
        className="fixed left-0 top-0 z-30 hidden h-screen w-72 border-r border-white/10 bg-slate-950/75 p-5 backdrop-blur-2xl lg:block"
      >
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300 text-slate-950">
            <Gauge size={20} />
          </div>
          <div>
            <div className="font-semibold tracking-tight">InferenceOps</div>
            <div className="text-xs text-slate-500">Benchmark control plane</div>
          </div>
        </Link>
        <nav className="mt-10 space-y-1" aria-label="Primary">
          {nav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-white text-slate-950"
                    : "text-slate-400 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-3xl border border-cyan-200/20 bg-cyan-300/10 p-4">
          <div className="text-sm font-medium text-cyan-100">Local mode</div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Runs mock benchmarks through the Python CLI. Real GPU endpoints require your external stack.
          </p>
        </div>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur-2xl md:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="lg:hidden">
              <Link href="/" className="font-semibold">InferenceOps</Link>
            </div>
            <div className="hidden text-sm text-slate-400 lg:block">
              Accurate local UI over `benchmarks/`, `cost/`, and `infra/`
            </div>
            <div className="flex items-center gap-3">
              <CommandPalette />
              <Link
                href="/platform/benchmarks"
                className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-200"
              >
                Run mock benchmark
              </Link>
            </div>
          </div>
          <nav className="no-scrollbar mt-3 flex gap-2 overflow-x-auto lg:hidden" aria-label="Mobile primary">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs",
                  pathname === item.href
                    ? "border-cyan-200 bg-cyan-200 text-slate-950"
                    : "border-white/10 text-slate-400",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main id="main-content" className="px-4 py-8 md:px-8" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
