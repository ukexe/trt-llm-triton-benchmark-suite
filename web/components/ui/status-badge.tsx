import type { StatusKind } from "@/lib/types";
import { cn } from "@/lib/utils";

const labels: Record<StatusKind, string> = {
  implemented: "Implemented",
  template: "Template",
  planned: "Roadmap",
  experimental: "Experimental",
};

const styles: Record<StatusKind, string> = {
  implemented: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  template: "border-cyan-300/30 bg-cyan-300/10 text-cyan-100",
  planned: "border-slate-400/25 bg-slate-400/10 text-slate-200",
  experimental: "border-amber-300/30 bg-amber-300/10 text-amber-100",
};

export function StatusBadge({ status, className }: { status: StatusKind; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em]",
        styles[status],
        className,
      )}
    >
      {labels[status]}
    </span>
  );
}
