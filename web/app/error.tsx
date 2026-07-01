"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-white">
        <main className="grid min-h-screen place-items-center p-6">
          <div className="glass max-w-xl rounded-[2rem] p-8 text-center">
            <AlertTriangle className="mx-auto text-amber-200" size={32} />
            <h1 className="mt-5 text-3xl font-semibold">The console hit a recoverable error</h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {error.message || "A route failed while reading local project data."}
            </p>
            {error.digest ? <p className="mt-2 font-mono text-xs text-slate-500">{error.digest}</p> : null}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={reset}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-5 py-3 font-medium text-slate-950"
              >
                <RefreshCw size={18} />
                Try again
              </button>
              <Link
                href="/platform"
                className="inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 font-medium text-white"
              >
                Back to dashboard
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
