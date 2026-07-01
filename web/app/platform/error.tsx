"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function PlatformError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="glass rounded-[2rem] p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-300/10 text-amber-200">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Unable to render this platform view</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-400">
            {error.message || "Local files may be missing, malformed, or temporarily unavailable."}
          </p>
          {error.digest ? <p className="mt-2 font-mono text-xs text-slate-500">{error.digest}</p> : null}
          <button
            onClick={reset}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 font-medium text-slate-950"
          >
            <RefreshCw size={18} />
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
