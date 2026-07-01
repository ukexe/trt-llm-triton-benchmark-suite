import { PageHeader } from "@/components/dashboard/page-header";
import { RunBenchmarkPanel } from "@/components/dashboard/run-benchmark-panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { getExperimentConfigs, isPublicDeployment } from "@/lib/repo-data";

export default async function BenchmarksPage() {
  const configs = await getExperimentConfigs();

  return (
    <div>
      <PageHeader eyebrow="Benchmark Creation" title="Configure, inspect, and run experiments">
        Choose one of the real YAML configs, run it through the mock backend locally, or use the
        command preview as the contract for real GPU endpoints.
      </PageHeader>
      <RunBenchmarkPanel configs={configs} publicMode={isPublicDeployment} />

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {configs.map((config) => (
          <div key={config.path} className="glass rounded-[2rem] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{config.name}</h2>
                <p className="mt-1 font-mono text-xs text-cyan-200">{config.path}</p>
              </div>
              <StatusBadge status={config.status} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                {config.summary}
              </span>
              {config.backends.map((backend) => (
                <span key={backend} className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                  {backend}
                </span>
              ))}
            </div>
            <pre className="mt-5 max-h-80 overflow-auto rounded-3xl border border-white/10 bg-black/50 p-4 text-xs leading-5 text-slate-300">
              {config.raw}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
