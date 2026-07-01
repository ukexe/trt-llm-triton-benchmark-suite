"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Play, RefreshCw, Terminal } from "lucide-react";

import type { BenchmarkJob, ExperimentConfigCard } from "@/lib/types";
import { cn } from "@/lib/utils";

export function RunBenchmarkPanel({
  configs,
  publicMode = false,
}: {
  configs: ExperimentConfigCard[];
  publicMode?: boolean;
}) {
  const defaultConfig =
    configs.find((config) => config.file === "single_gpu_baseline.yaml") ?? configs[0];
  const [configPath, setConfigPath] = useState(defaultConfig?.path ?? "");
  const [numRequests, setNumRequests] = useState(12);
  const [job, setJob] = useState<BenchmarkJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const selected = useMemo(
    () => configs.find((config) => config.path === configPath),
    [configs, configPath],
  );

  useEffect(() => {
    if (!job || (job.status !== "running" && job.status !== "queued")) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/jobs/${job.id}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`Job status returned ${response.status}`);
        const payload = (await response.json()) as { job: BenchmarkJob };
        setPollError(null);
        setJob(payload.job);
      } catch (pollFailure) {
        setPollError(pollFailure instanceof Error ? pollFailure.message : "Unable to refresh job status");
      }
    }, 1200);
    return () => window.clearInterval(timer);
  }, [job]);

  async function start() {
    setError(null);
    setPollError(null);
    setJob(null);
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ configPath, numRequests }),
      });
      const payload = (await response.json()) as { job?: BenchmarkJob; error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Unable to start benchmark");
        return;
      }
      if (!payload.job) throw new Error("Benchmark API did not return a job.");
      setJob(payload.job);
    } catch (startFailure) {
      setError(startFailure instanceof Error ? startFailure.message : "Unable to start benchmark");
    }
  }

  const running = job?.status === "running" || job?.status === "queued";

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="glass rounded-[2rem] p-6">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <Play className="text-cyan-200" size={20} />
          Create local run
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          {publicMode
            ? "The public Cloudflare deployment is read-only. Run commands locally or wire an external runner to execute new benchmarks."
            : "This invokes the repository's Python benchmark runner with `--backend mock`, so the full config → metrics → artifact path works without a GPU."}
        </p>
        <label className="mt-6 block text-sm text-slate-300">
          Experiment config
          <select
            value={configPath}
            onChange={(event) => setConfigPath(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-200"
          >
            {configs.map((config) => (
              <option key={config.path} value={config.path}>
                {config.file}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm text-slate-300">
          Mock requests
          <input
            type="number"
            min={1}
            max={128}
            value={numRequests}
            onChange={(event) => setNumRequests(Number(event.target.value))}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-200"
          />
        </label>
        <button
          onClick={start}
          disabled={!configPath || running || publicMode}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-cyan-300 px-5 py-3 font-medium text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {running ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />}
          {publicMode ? "Execution disabled publicly" : running ? "Benchmark running" : "Run mock benchmark"}
        </button>
        {publicMode ? (
          <div className="mt-4 rounded-2xl border border-cyan-200/20 bg-cyan-300/10 p-3 text-sm leading-6 text-cyan-100">
            Public mode serves bundled benchmark artifacts. The Python/GPU runner remains a local or external-runner workflow.
          </div>
        ) : null}
        {error ? <div className="mt-4 rounded-2xl bg-rose-400/10 p-3 text-sm text-rose-200">{error}</div> : null}
        {pollError ? <div className="mt-4 rounded-2xl bg-amber-400/10 p-3 text-sm text-amber-100">Status refresh degraded: {pollError}</div> : null}
        {selected ? (
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
            <div className="text-sm font-medium">{selected.name}</div>
            <div className="mt-2 text-sm text-slate-400">{selected.summary}</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.backends.map((backend) => (
                <span key={backend} className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
                  {backend}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-3 font-mono text-xs leading-5 text-slate-400">
          python -m benchmarks.runner.client --config {configPath || "<config>"} --backend mock --out results --num-requests {numRequests}
        </div>
      </div>

      <div className="glass rounded-[2rem] p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-lg font-semibold">
            <Terminal className="text-cyan-200" size={20} />
            Live command output
          </div>
          {job ? (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]",
                job.status === "completed" && "bg-emerald-400/10 text-emerald-200",
                job.status === "failed" && "bg-rose-400/10 text-rose-200",
                running && "bg-cyan-300/10 text-cyan-100",
              )}
            >
              {job.status}
            </span>
          ) : null}
        </div>
        <div
          className="mt-4 min-h-80 overflow-hidden rounded-3xl border border-white/10 bg-black/70 p-4 font-mono text-xs leading-6 text-slate-300"
          role="log"
          aria-live="polite"
          aria-label="Benchmark command output"
        >
          {job ? (
            <div className="space-y-1">
              {job.logs.map((line, index) => (
                <div key={`${line}-${index}`}>{line}</div>
              ))}
            </div>
          ) : (
            <div className="flex h-72 flex-col items-center justify-center text-center text-slate-500">
              <RefreshCw className="mb-4" size={24} />
              Start a mock run to stream Python CLI output here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
