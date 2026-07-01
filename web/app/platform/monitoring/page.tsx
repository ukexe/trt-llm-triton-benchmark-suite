import { Activity, AlertTriangle, Cpu, Gauge } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getSummaries } from "@/lib/repo-data";
import { formatNumber } from "@/lib/utils";

export default async function MonitoringPage() {
  const summaries = await getSummaries();
  const latest = summaries[0];
  const gpu = latest?.gpu;
  const firstGpu = gpu?.gpus ? Object.values(gpu.gpus)[0] : undefined;

  return (
    <div>
      <PageHeader eyebrow="Monitoring" title="GPU telemetry, benchmark KPIs, and observability wiring">
        Current runs embed `nvidia-smi` summaries when available. Prometheus/Grafana configs exist
        as templates and need final ingestion wiring for benchmark textfiles.
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard
          label="GPU sampler"
          value={gpu?.available ? "Available" : "Unavailable"}
          detail={gpu?.available ? `${gpu.samples ?? 0} samples` : gpu?.reason ?? "No local run yet"}
          icon={<Cpu size={20} />}
        />
        <MetricCard
          label="Mean GPU util"
          value={firstGpu?.util_pct ? `${formatNumber(firstGpu.util_pct.mean)}%` : "No data"}
          detail="From nvidia-smi summary"
          icon={<Gauge size={20} />}
        />
        <MetricCard
          label="Peak memory"
          value={firstGpu?.mem_used_mb ? `${formatNumber(firstGpu.mem_used_mb.max)} MiB` : "No data"}
          detail="Per-run GPU sample"
          icon={<Activity size={20} />}
        />
        <MetricCard
          label="Power max"
          value={firstGpu?.power_w ? `${formatNumber(firstGpu.power_w.max)} W` : "No data"}
          detail="Power can be N/A on some devices"
          icon={<AlertTriangle size={20} />}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {[
          {
            title: "Per-run metrics.prom",
            status: "implemented" as const,
            body: "The aggregator writes Prometheus text exposition for benchmark TPS, RPS, latency, TTFT, errors, and token totals.",
          },
          {
            title: "DCGM exporter",
            status: "template" as const,
            body: "Compose includes DCGM exporter for GPU utilization, memory, and power. Kubernetes DCGM wiring is still planned.",
          },
          {
            title: "Grafana dashboard",
            status: "template" as const,
            body: "A dashboard JSON exists for GPU utilization, memory, Triton request rate, and power draw.",
          },
        ].map((item) => (
          <div key={item.title} className="glass rounded-[2rem] p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-semibold">{item.title}</h2>
              <StatusBadge status={item.status} />
            </div>
            <p className="mt-4 leading-7 text-slate-400">{item.body}</p>
          </div>
        ))}
      </div>
      {latest ? (
        <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_1fr]">
          <div className="glass rounded-[2rem] p-6">
            <h2 className="text-lg font-semibold">Benchmark KPI exposition</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              These are the same core metrics written to `metrics.prom` for node_exporter textfile
              collector or Pushgateway ingestion.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["llm_bench_output_tps", latest.throughput.output_tps],
                ["llm_bench_requests_per_second", latest.throughput.rps],
                ["llm_bench_latency_seconds_p95", latest.latency_s.p95],
                ["llm_bench_ttft_seconds_p95", latest.ttft_s.p95],
                ["llm_bench_errors_total", latest.counts.errors],
                ["llm_bench_output_tokens_total", latest.tokens.total_output],
              ].map(([metric, value]) => (
                <div key={metric} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="font-mono text-xs text-cyan-100">{metric}</div>
                  <div className="mt-2 text-2xl font-semibold">{formatNumber(Number(value))}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-[2rem] p-6">
            <h2 className="text-lg font-semibold">Freshness and wiring</h2>
            <div className="mt-5 space-y-3">
              {[
                ["Latest summary", latest.path ?? "results/<run>/summary.json", "implemented"],
                ["Prometheus textfile", `results/${latest.meta.name}/metrics.prom`, "implemented"],
                ["Grafana dashboard", "infra/grafana/dashboards/llm-inference-overview.json", "template"],
                ["Pushgateway/textfile ingestion", "Not wired in this repository", "planned"],
              ].map(([label, value, status]) => (
                <div key={label} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium">{label}</div>
                    <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      {status}
                    </span>
                  </div>
                  <div className="mt-2 break-all font-mono text-xs text-cyan-100">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
