import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  detail,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("glass rounded-3xl p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="text-sm text-slate-400">{label}</div>
        {icon ? <div className="text-cyan-200">{icon}</div> : null}
      </div>
      <div className="mt-4 text-3xl font-semibold tracking-tight text-white">{value}</div>
      {detail ? <div className="mt-3 text-sm leading-6 text-slate-400">{detail}</div> : null}
    </div>
  );
}
