"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";

import type { BenchmarkJob } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LiveJobs() {
  const [jobs, setJobs] = useState<BenchmarkJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [disabledReason, setDisabledReason] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const response = await fetch("/api/jobs", { cache: "no-store" });
        if (!response.ok) throw new Error(`Jobs API returned ${response.status}`);
        const payload = (await response.json()) as {
          jobs: BenchmarkJob[];
          disabled?: boolean;
          reason?: string;
        };
        if (mounted) {
          setJobs(payload.jobs);
          setDisabledReason(payload.disabled ? payload.reason ?? "Live jobs are disabled." : null);
          setError(null);
          setLoading(false);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load jobs");
          setLoading(false);
        }
      }
    }
    load();
    const timer = window.setInterval(load, 1500);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  if (loading) {
    return (
      <div className="glass rounded-[2rem] p-10 text-center" role="status">
        <Loader2 className="mx-auto animate-spin text-cyan-200" size={28} />
        <h2 className="mt-4 text-xl font-semibold">Loading local job state</h2>
        <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-400">
          Checking the in-memory Next.js job registry.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-[2rem] p-10 text-center" role="alert">
        <AlertTriangle className="mx-auto text-amber-200" size={28} />
        <h2 className="mt-4 text-xl font-semibold">Job status is degraded</h2>
        <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-400">{error}</p>
      </div>
    );
  }

  if (disabledReason) {
    return (
      <div className="glass rounded-[2rem] p-10 text-center">
        <Clock className="mx-auto text-cyan-200" size={28} />
        <h2 className="mt-4 text-xl font-semibold">Live execution is disabled on the public site</h2>
        <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-400">{disabledReason}</p>
      </div>
    );
  }

  if (!jobs.length) {
    return (
      <div className="glass rounded-[2rem] p-10 text-center">
        <Clock className="mx-auto text-slate-500" size={28} />
        <h2 className="mt-4 text-xl font-semibold">No local jobs in memory</h2>
        <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-400">
          Start a mock benchmark from the Benchmark Creation page. Jobs are intentionally local and
          in-memory; persisted multi-user history is marked roadmap.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => {
        const Icon = job.status === "completed" ? CheckCircle2 : job.status === "failed" ? XCircle : Clock;
        return (
          <div key={job.id} className="glass rounded-[2rem] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    job.status === "completed" && "text-emerald-300",
                    job.status === "failed" && "text-rose-300",
                    (job.status === "running" || job.status === "queued") && "text-cyan-200",
                  )}
                />
                <div>
                  <div className="font-medium">{job.configPath}</div>
                  <div className="font-mono text-xs text-slate-500">{job.id}</div>
                </div>
              </div>
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300">
                {job.status}
              </span>
            </div>
            <div
              className="mt-5 rounded-3xl border border-white/10 bg-black/60 p-4 font-mono text-xs leading-6 text-slate-300"
              role="log"
              aria-live={job.status === "running" ? "polite" : "off"}
            >
              {job.logs.slice(-14).map((line, index) => (
                <div key={`${job.id}-${index}`}>{line}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
